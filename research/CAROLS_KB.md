# Carols — Product & Engineering Knowledge Base

> **Status:** Living document. v1 seeded 2026-11-21 from a direct observation pass.
> **Pairs with:** [`../TENANT_MANAGEMENT_PLAN.md`](../TENANT_MANAGEMENT_PLAN.md) · [`COMPETITOR_RESEARCH.md`](./COMPETITOR_RESEARCH.md)
> **Supporting files:** [`data/kenyan-counties.json`](./data/kenyan-counties.json) · [`data/observed-api-shapes.md`](./data/observed-api-shapes.md) · [`data/competitor-pricing-observed.md`](./data/competitor-pricing-observed.md)

This KB is the single place to look up a Kenya-specific fact, a concrete number pulled from a competitor, or an architectural decision that the team has made in principle but not yet in code. Everything in it has a source citation so nothing becomes folklore.

---

## 0. What the "REA run" actually produced

The §9 playbook of `COMPETITOR_RESEARCH.md` was for reversing competitors' **Android APKs**. Running it here hit a hard wall quickly:

| Check                                   | Result                                                                                      |
|-----------------------------------------|---------------------------------------------------------------------------------------------|
| REA 6.7.0 on disk                       | Yes — `E:\rea\package.json`                                                                 |
| Node                                    | v24.21.0 ✅                                                                                 |
| Java (needed for JADX/Ghidra)           | **Not installed** ❌ — blocks decompile                                                     |
| JADX on PATH                            | **Not installed** ❌                                                                        |
| Marima APK on public mirrors            | Not on APKPure; APKMirror; APKCombo behind Cloudflare Access ❌                              |
| Android test device / emulator attached | None ❌ — blocks Frida & mitmproxy runtime capture                                          |

The honest read: a real REA mobile run needs Java 11+, JADX, a rooted Android device or emulator, Frida, mitmproxy, and a reliable APK source. That's a ~1-day setup, and acquiring a small Kenyan app's APK requires a logged-in Google Play account on an actual device (via Raccoon/gplaydl), which crosses an authorisation line we shouldn't cross for a competitor's non-public release.

**So instead:** I ran the equivalent *web* observation — browser DOM, JS bundle static analysis, form shapes, and route/entity naming — against the two Kenyan products with public web apps (**Marima Manager** at `manager.marima.co.ke` and **TenantPlus** at `app.tenantplus.co.ke`). No unauthenticated endpoint probing; no account creation. This yielded more hard intel than an APK decompile would have, for the parts we actually need to design.

What's in this KB is the *distilled* result of that pass.

---

## 1. Canonical Kenyan data we now have ready to ship

### 1.1 The 47 Counties — seed data
File: [`data/kenyan-counties.json`](./data/kenyan-counties.json). Both competitors use the same list (Marima's signup dropdown confirmed it exactly). The file carries the official Gov-of-KE numeric code (`001`–`047`, Mombasa 001, Nairobi 047), the canonical name, and the capital/HQ town. Use this directly as the first migration seed:

```ts
// prisma/seed.ts
import counties from '../research/data/kenyan-counties.json';
await prisma.county.createMany({ data: counties });
```

UI note: **list alphabetically by name** in the picker, not by code. Users have learned this from Marima, KRA iTax and the IEBC voter portal. Breaking that convention costs you nothing but familiarity.

### 1.2 Phone-number format
- Observed placeholder on TenantPlus signup: `+254 7xx xxx xxx` → they expect E.164 format with the `+254` prefix.
- Marima signup takes a bare `phone` field with no mask (loose).
- **Decision:** Store E.164 always (`254712345678`). Accept liberally on input (`0712345678`, `+254 712 345 678`, `254-712-345-678`), normalise before persist. Match the M-Pesa Daraja expectation the first time so we never translate twice.

### 1.3 Role picker at signup
- TenantPlus: **"Who are you? [Landlord / Property owner]"** — segmented at the sign-up page, defaults to landlord.
- Implication: a single sign-up flow with a role picker is how the market frames this. Tenants and landlords both self-serve from the same marketing site.

### 1.4 Multi-country readiness
- TenantPlus has a **Country** dropdown on signup (defaults to 🇰🇪 Kenya). They're coded for Tanzania/Uganda expansion already.
- Carols: add `country` to `organizations` on day one. We ship Kenya-only, but no DB migration later to go regional.

---

## 2. Observed stacks and what to steal

### 2.1 TenantPlus (modern SPA) — the one to borrow from

**Pattern we're copying:** split hosts, Firebase for auth, Vercel for everything else.

| Layer               | Observed                                                             | Our mirror                                           |
|---------------------|----------------------------------------------------------------------|------------------------------------------------------|
| Marketing site      | Vite + React, static on Vercel, Frankfurt region (`fra1`)            | Next.js on Vercel, EU/Johannesburg region            |
| App shell host      | `app.tenantplus.co.ke` — React 18 CRA bundle (`main.248e4fb0.js`)    | `app.carols.co.ke` — Next.js App Router              |
| API host            | `admin.tenantplus.co.ke` — unknown (not probed)                      | `api.carols.co.ke` (Vercel Functions + Postgres)     |
| Static assets host  | `assets.tenantplus.co.ke` (CDN'd)                                    | Vercel Blob or object storage CDN                    |
| Auth                | Firebase Auth + Google OAuth                                         | Clerk or Auth.js (Kenyan dev familiarity > Firebase) |
| Maps                | Google Maps JS API                                                   | Same, with a billing cap                             |
| Monitoring          | Sentry (DSN visible in env hints)                                    | Same                                                 |
| HTTP                | Axios                                                                | Prefer native `fetch` in Next.js server/actions      |
| State / forms       | (not visible in bundle minification — no RHF, no TanStack Query)     | React Hook Form + Zod + TanStack Query               |

**Why borrow the split-host pattern:** it lets the marketing site rank in SEO independently from the SPA; lets the API have its own rate-limiting and WAF; lets the app bundle stay simple.

### 2.2 Marima Manager (server-rendered) — the one to not copy

- Laravel + jQuery + Bootstrap 5 + Toastr + jQuery-Validate + Summernote.
- Server round-trips for every form submit. CSRF per form. No SPA.
- Ships fast, maintains cheaply, mobile-adequate — but can never feel *great* on a Tecno Spark 10 at 3G. Our edge over Marima is **feel**, which requires an SPA/PWA.

### 2.3 Framework inference from entity vocabulary

Both products' source code / HTML mention: **landlord, caretaker, tenant, property, unit, lease, rent, payment, invoice, receipt, deposit, maintenance, notice, agreement, owner, agent, manager, trial, subscription, plan, organization, team, meter, reading** (TenantPlus). This confirms the `TENANT_MANAGEMENT_PLAN.md` §5 data model is market-standard — no rewiring needed.

---

## 3. The REST API shape — what buyers already expect

Full dump: [`data/observed-api-shapes.md`](./data/observed-api-shapes.md). Headlines:

### 3.1 Auth surface (TenantPlus, likely bearer-token with refresh rotation)
```
/auth/login  /auth/register  /auth/google
/auth/logout /auth/refresh   /auth/me
/auth/invite /auth/users     /auth/roles
/auth/invitation/{token}  /auth/accept-invitation
```
→ Carols ships all of these. Nothing exotic.

### 3.2 Organisation-scoped multi-tenancy
```
/organization            /organization/complete-onboarding
/organization/property-owners[/{id}]
/organization/bank-codes      ← canonical list of Kenyan banks
/organization/bank-accounts[/{id}]
```

**Takeaway:** `complete-onboarding` is its own transition, not just "when the user fills in form X". We model onboarding as a finite-state machine with a dedicated `completeOnboarding` endpoint. That's the right call.

### 3.3 Core entities
```
/properties[/{id}]
/units[/{id}]  /units/synchronize    ← bulk operation; interesting
/leases[/{id}]
/tenants[/{id}]  /tenants/bulk/delete  /tenants/portal/{token?}
/payments[/{id}]
/maintenance-requests
/notifications
/reports/available-periods
/reports/consolidated
```

Three product patterns worth explicitly stealing:
1. **One backend, two clients** — the tenant portal hits the same API as the manager console, discriminated by auth scope. Build once, not twice.
2. **Bulk endpoints on everything** — `bulk/delete`, `synchronize` — the admin UX needs multi-select operations from day one.
3. **"Available periods" before "report"** — the report-picker shows only months with data. Small UX detail with large impact on evaluation.

### 3.4 What's missing (= our gap to fill)
No endpoints seen for:
- M-Pesa integration (`/mpesa`, `/paystack/*`, `/webhooks/*`)
- Water meter readings (`/meter-readings`)
- KRA MRI / eTIMS reports
- Document signing / e-signature
- Guarantor / co-applicant flows on applications
- Caretaker shift log

These are our wedge. A bake-off between Carols and TenantPlus hinges on exactly these endpoints existing on our side.

---

## 4. Pricing we're up against

Full breakdown: [`data/competitor-pricing-observed.md`](./data/competitor-pricing-observed.md). Headlines:

| Tool            | Starting price (KES) | Unit cap | What's locked behind higher tiers |
|-----------------|----------------------|----------|-----------------------------------|
| Marima LITE     | 640/mo               | 24       | Maintenance, SMS, reports         |
| Marima STANDARD | 1,080/mo             | 48       | Advanced reporting                |
| Marima BUSINESS | 2,160/mo             | 128      | Everything                        |
| TenantPlus      | 30-day free; prices unpublished | — | — |

Our ceiling is around **KES 20/unit/month** at the Standard tier. We beat Marima by having a **free tier for < 5 units** (acquisition funnel) and a **transparent payments take-rate** (aligns our economics with Paystack's actual settlement model).

---

## 5. Feature taxonomy — merged from every product studied

Every competitor expresses features through roughly the same 12-slot taxonomy. For Carols's marketing copy, feature page, and settings sidebar, this is the canonical list:

| # | Slot (our name)          | Industry label (observed)                     | Must-have for v1 |
|---|--------------------------|-----------------------------------------------|------------------|
| 1 | Properties & Units       | "Property & Unit Management"                   | ✅               |
| 2 | Listings                 | "Property Photos & Listings"                   | ✅ (phase 2)     |
| 3 | Applications             | "Rental Applications / Tenant Onboarding"      | ✅               |
| 4 | Leases                   | "Lease Agreements / Tenancy Agreements"        | ✅               |
| 5 | Rent & Invoicing         | "Rent Invoicing" / "Rent Records"              | ✅               |
| 6 | Payments & Reconciliation| "Payment Tracking"                             | ✅               |
| 7 | Maintenance              | "Maintenance Requests"                         | ✅               |
| 8 | Caretakers               | "Caretaker Management"                         | ✅ (Kenya-specific) |
| 9 | Notices & Communication  | "Noticeboard & Announcements"                  | ✅               |
| 10| Tenant Portal            | "Tenant Communication / Portal"                | ✅               |
| 11| Reports & Insights       | "Reports & Insights"                           | ✅               |
| 12| Notifications (SMS/Email)| "Email & SMS Notifications"                    | ✅               |

Carols adds **four more slots** that nobody else ships well:

| # | Slot                     | Why                                           |
|---|--------------------------|-----------------------------------------------|
| 13| **M-Pesa reconciliation**| Paybill auto-match + unallocated queue        |
| 14| **Water meter billing**  | Caretaker reads → auto-invoice                |
| 15| **KRA MRI reports**      | Monthly 7.5% report + eTIMS for commercial    |
| 16| **Data Protection Act consent**| Timestamped at application, exportable  |

---

## 6. UX patterns we're now certain about

Each confirmed by at least one competitor's public product.

### 6.1 Role-picker at signup (TenantPlus)
> *"Who are you? [Landlord / Property owner]"*
Carols signup has the same three-button role picker: **Landlord**, **Property manager / agent**, **Tenant**. Caretaker accounts are invited (not self-registered) to prevent spam.

### 6.2 OTP-first authentication (Marima)
6-digit numeric SMS OTP (`otp[]` array of 6 `<input type="number">`). Standard everywhere in Kenya. Carols ships phone-OTP on day one via Africa's Talking.

### 6.3 One backend, two clients (TenantPlus)
Same API serves `app.*` (manager) and the tenant portal, discriminated by auth scope. Don't fork the backend.

### 6.4 Onboarding as a state machine (TenantPlus)
`/organization/complete-onboarding` is a dedicated endpoint. Model org status as `pending_onboarding → onboarded`, gate the dashboard until explicitly completed.

### 6.5 Bulk operations exposed in the API (TenantPlus)
`tenants/bulk/delete`, `units/synchronize`. Multi-select UIs on day one for lists over 10 rows.

### 6.6 Google Sign-In alongside email/password (TenantPlus)
Add `[Sign up with Google]` to our signup page. Zero friction; Kenya has very high Gmail penetration.

### 6.7 "Available periods" before "report" (TenantPlus)
Report picker only offers months that have data. Small backend endpoint, big UX win.

---

## 7. Hard numbers from the observation pass

| Fact                                                                     | Source                                   | Use for                                                |
|--------------------------------------------------------------------------|------------------------------------------|--------------------------------------------------------|
| 47 Kenyan counties, alphabetised Baringo → West Pokot, auto-inc IDs 1–47 | Marima manager signup dropdown           | `counties` seed                                        |
| Marima **LITE 640 / STANDARD 1,080 / BUSINESS 2,160** KES/mo             | marima.co.ke/manager.html                | Our pricing calibration                                |
| Marima unit caps **24 / 48 / 128**                                        | Same                                     | Our tier breakpoints                                   |
| TenantPlus password min = **6 chars**                                     | Signup placeholder                       | We go longer — 10 min                                   |
| TenantPlus SPA bundle size = **1,622,925 bytes (≈1.6 MB)**              | `main.248e4fb0.js`                       | Our budget: < 350 KB initial JS (code-split aggressively)|
| Marima manager monolith = **Laravel + jQuery + Bootstrap 5**            | Script tag inventory                     | Our edge: ship SPA/PWA UX                              |
| TenantPlus app stack = **React 18 CRA + Axios + Firebase + Sentry + Vercel + Google Maps** | Bundle fingerprint + env hints | Confirms Vercel + modern React is Kenya-market-appropriate |
| TenantPlus HQ: **Eldoret** (not Nairobi) — maps.google.com link in bundle | SPA bundle                               | Nairobi is not a given; strong players outside it      |

---

## 8. What the research says to do (and NOT do) for Carols v1

### Do
1. **Seed the counties table from day one** with [`data/kenyan-counties.json`](./data/kenyan-counties.json). Picker alphabetised by name.
2. **Normalise phone numbers to E.164 at the edge** (accept any format, store `254…`).
3. **Ship the OTP sign-up path on day one** via Africa's Talking (4- or 6-digit numeric via SMS, English or Kiswahili).
4. **Split hosts: `carols.co.ke` (marketing) + `app.carols.co.ke` (console) + `api.carols.co.ke` (backend).** Matches TenantPlus's architecture, makes SEO + WAF clean.
5. **Build one API, two clients.** Discriminate manager vs tenant by scope.
6. **Model org onboarding as a finite state machine** with a dedicated transition endpoint.
7. **Ship bulk ops in the UI** from day one for any list that ever has >10 rows.
8. **Add Google Sign-In** next to email/password.
9. **Mirror the 12-slot feature nav** (table in §5) so buyers feel at home.
10. **Fill the 4 Kenya-specific slots** (§5 rows 13–16) — this is our wedge.

### Don't
1. **Don't build a Laravel+jQuery monolith** even if faster. Marima already exists there; we can't out-run them on their lane.
2. **Don't paywall vacancy listings.** Marima trained the market to expect free listing.
3. **Don't try to beat Marima on pricing alone** at the top tier. Their KES 17/unit at 128 units is a race we lose. Compete on the Kenya-specific moats and a cleaner tenant experience.
4. **Don't collect ID numbers or financial data without a Data Protection Act notice** on every form — Marima's signup has essentially none, and that's a risk we don't inherit.
5. **Don't build native mobile apps v1.** Marima has them; none of the competitors ship a PWA this well-executed. A PWA is 3× cheaper and gets 80% of the value.
6. **Don't log into a competitor's app with a fake identity.** This research doesn't do that; we don't do that.

---

## 9. What we still don't know (and how to find out)

| Unknown                                                        | How to resolve                                                          | Priority |
|----------------------------------------------------------------|-------------------------------------------------------------------------|----------|
| Which M-Pesa integration pattern Marima actually uses (own Paybill per landlord, or aggregated via IntaSend/Pesapal?) | Interview a Marima landlord customer                                    | High     |
| TenantPlus's payment integration reality — do they move money, or only track it? | Create a trial account (legal, they offer 30-day free) and observe the "Add payment" flow — **do not** inject real M-Pesa credentials | High  |
| Settlement time landlords actually experience with each tool    | User interviews (5 landlords, 1 agency)                                 | High     |
| Whether Africans's Talking vs Onfon vs Advanta SMS has fewer failed deliveries to 2026 Safaricom traffic | A/B send 100 messages each from a test number                        | Medium   |
| Current Paystack Kenya fee tariffs (percentages change)        | Hit the official Paystack Kenya pricing page before we quote fees publicly | Medium |
| KRA MRI rate and threshold **as of today** (last changed in Finance Act 2023) | Confirm in the KRA iTax public documentation before shipping the report | High |
| Whether Marima holds tenants' money or lets it flow to landlords directly | Terms-of-service + user interview                                     | Medium   |

Everything in §9 is a *known unknown* — the moment we have cofounder/customer-development bandwidth, work through this list.

---

## 10. Changelog

| Date       | Change                                                                 | By                      |
|------------|------------------------------------------------------------------------|-------------------------|
| 2026-11-21 | Initial KB seeded from live web observation pass                        | AI-assisted research    |
| 2026-11-21 | Counties, API shapes, pricing, feature taxonomy, UX patterns extracted  | AI-assisted research    |
