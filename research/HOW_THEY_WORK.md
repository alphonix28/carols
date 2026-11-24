# How These Tenant-Management Apps Actually Work

> **Companion to:** [`COMPETITOR_RESEARCH.md`](./COMPETITOR_RESEARCH.md) (the "what and why") and [`CAROLS_KB.md`](./CAROLS_KB.md) (the "so we should…").
> **This document:** the step-by-step mechanics. When a landlord signs up, what happens? When a tenant pays rent, what goes where? When the tenant clicks "maintenance", what does the manager see?
> **Verification level** for each claim is marked:
> `✅ verified` — directly observed in the browser pane or in their public bundle/HTML.
> `🔎 inferred` — strong signal from product copy, UI patterns, or API endpoint names.
> `❔ guess` — common industry pattern; not confirmed for this specific product.

---

## 0. The shared skeleton (all seven products)

Every tenant-management app below is some variation of this spine:

```
                  ┌─────────────────────────────────────────────────┐
                  │             Public marketing site                │
                  │  (SEO pages, pricing, "Book a demo" / "Sign up") │
                  └──────────────────────┬──────────────────────────┘
                                         │ account creation
                                         ▼
      ┌───────────────────────────────────────────────────────────────────┐
      │                  ORGANIZATION (the SaaS customer)                  │
      │   = a landlord, agency, or property-management company             │
      │                                                                    │
      │   Users (staff)  ──  Owners  ──  Properties  ──  Units             │
      │                                           │                       │
      │                                           ▼                       │
      │                              LEASE ──  Tenant(s) ─┐               │
      │                                │                   │               │
      │                     Charges (what they owe)        │               │
      │                     Payments (what came in) ◄──────┘               │
      │                     Maintenance requests                           │
      │                     Documents                                      │
      │                     Messages & notifications                       │
      │                                                                    │
      └──────────────────┬──────────────────────┬───────────────────────────┘
                         │                      │
                         ▼                      ▼
                 Manager console         Tenant portal (same backend)
                 (desktop-first)         (mobile-first)
                         │                      │
                         ▼                      ▼
             Payouts to owners        Pay rent → payment rail
             (ACH / M-Pesa B2C)       (ACH / card / M-Pesa STK)
```

The shape doesn't change meaningfully between products. What changes is:
1. **The payment rail** (ACH + card in the US, M-Pesa Paybill in Kenya).
2. **Who holds the money** (the landlord's own bank, the platform's bank, or a sub-account inside a payment provider).
3. **How much is automated** (reminders, late fees, reconciliation, AI triage).
4. **Whether the backend is a Laravel monolith or a modern API + SPA**.

Everything else is UX polish and feature breadth.

---

## 1. DoorLoop — "agentic AI, instant books" (US, modern)

### What it is
A full-suite property-management SaaS. One system that holds leases, accounting, payments, maintenance, and now AI agents that take actions under the operator's rules.

### The actors
- **Property-management company staff** (admin, bookkeeper, leasing agent, maintenance coordinator)
- **Property owners** (clients of the PM company, sometimes different people from the staff)
- **Tenants** (residents paying rent)
- **Vendors** (plumbers, cleaners, etc.)
- **DoorLoop AI** (the agent that drafts notices, categorises transactions, triages maintenance)

### Landlord onboarding (how a manager starts using DoorLoop) 🔎
1. Clicks *"Start Free Trial"* on the marketing page → account creation (email, business name, phone).
2. Onboarding wizard asks for portfolio type (Residential / Multifamily / Single-Family / Commercial / Community Associations / Affordable Housing) — this configures feature visibility and reporting defaults.
3. Add first property → add units → add owner (if owner ≠ self) → set management fee rules.
4. Connect bank account (for ACH collections and owner distributions).
5. Connect QuickBooks (optional) for GL sync.
6. Import existing tenants via CSV, or add them one at a time → assign to units → create leases.
7. Enable automated reminders and late fees (defaults are opinionated; the operator can adjust).
8. Invite staff → assign roles & property-level scoping.

### How rent gets collected 🔎
```
Rent is due the 1st of the month
   ▼
On the 25th prior, DoorLoop posts "Rent – December" as a Charge on each lease
   ▼
Reminder email/SMS to tenant with a Pay-Now link (card / debit / ACH / cash / check)
   ▼
Tenant clicks Pay Now → provider-hosted checkout (card ↔ ACH via Stripe-equivalent)
   ▼
Webhook → DoorLoop marks Payment "succeeded" → allocates to the open Charge
   ▼
"Books update instantly when payments land" (their headline)
   ▼
Rent roll: this lease now shows ✅ Paid in December
   ▼
If no payment by the 5th (grace), Late Fee Charge is auto-posted + escalating notices
```
The one-sentence pitch *"Books update instantly when payments land"* means the Payment record **is** the GL entry, not a message passed to QuickBooks later. The ledger is the system of record; QuickBooks is a mirror.

### The applications & leasing flow 🔎
1. Operator adds a listing for the vacant unit → syndicated to Zillow / Trulia / HotPads.
2. Prospective tenant fills a rental application (demographics, employment, residence history, consents).
3. One click triggers tenant screening: **criminal, eviction, employment, credit** (TransUnion / Checkr-style).
4. Reports come back in minutes; operator approves or denies.
5. Lease generated from a template with merge fields; sent to the tenant for **e-signature**.
6. Once signed, move-in charges are invoiced and the tenant is onboarded to the portal.

### Maintenance 🔎
1. Tenant submits a request from the portal (category, description, "permission to enter", photos).
2. Operator triages → creates a Work Order → assigns an internal staff member or external Vendor.
3. Vendor updates status / uploads invoice from their own portal link.
4. Payment to the vendor goes through the same system.
5. **AI increasingly takes on the work between them** (their marketing claim) — likely means auto-categorisation, draft replies, suggested vendors.

### Money-out / owner statements 🔎
- Monthly, DoorLoop generates owner statements: income from all their properties − expenses − management fee = net distribution.
- Distribution sent via ACH; recorded in the ledger.
- Owner has a portal to see their properties, statements, financials.

### What's distinctive about DoorLoop's mechanics
- **One ledger, no sync layer.** Payment ↔ accounting in one commit.
- **AI agents that execute, not just suggest** (under operator-set rules and permissions).
- **Portfolio-type segmentation** at the org level — a Community Association tenant screen has violations and dues; a Multifamily screen has by-the-bed.
- Opinionated defaults with escape hatches — reminders, late fees, allocation order all have sensible out-of-the-box behaviour.

---

## 2. TurboTenant — "where landlords go to get it right" (US, DIY + concierge)

### What it is
A freemium PM tool aimed at the one-house, two-house, five-house landlord who used to use a spreadsheet. Also offers a flat-fee "Fully Managed" concierge service for operators who want to stop managing.

### The actors
- **DIY landlord** (self-manages 1–20 properties)
- **Tenant / applicant**
- **TurboTenant-employed concierge** (for Fully Managed clients)
- **Referral partners** (real-estate agents)

### Landlord onboarding ✅
1. Landing page asks *"Where are your rentals located? [Select your state]"* **before signup**. State is captured as personalisation + lead-capture hook.
2. Sign up → confirm email → choose Free or Premium ($139/yr flat).
3. First property added via a simple form (address, bedrooms, bathrooms, rent).
4. Prompted to publish a listing to attract applicants → syndicated to the tenant-side TurboTenant marketplace and partner sites.

### Where TurboTenant is different from the US pack
- The **marketing hero deliberately shows no product shot** (a lifestyle photo instead). The target buyer is scared of complex-looking software.
- **State-specific leases** are their lock-in — each US state has its own lease template already built into the product. Equivalent in Kenya would be county-specific tenancy-agreement clauses.
- **Fully Managed** is a flat-fee concierge: *"You don't pay until you get paid."* This means TurboTenant has an in-house ops team that will actually screen tenants, collect rent, dispatch maintenance.

### How rent gets collected ❔
1. Tenant pays via card or ACH through TurboTenant's portal.
2. Funds arrive to the landlord's linked bank in ~2–5 days (Premium is faster).
3. Landlord sees it in their dashboard.
4. Revenue to TurboTenant: card/ACH processing fee (sometimes charged to tenant, sometimes landlord).

### Applications & screening 🔎
1. Applicant fills a form on the public listing page.
2. Pays ~$40–55 (passed through to TransUnion) for a credit + criminal + eviction report.
3. Landlord sees the full report in-app with a one-click decision.

### What's distinctive
- **Emotional brand voice** aimed at first-timers.
- **Free software + payment fees + concierge services** as the monetisation stack. No per-unit SaaS fee at the entry.
- **State-specific document library** as a moat.

---

## 3. Buildium — "all the depth, with workflow automations" (US, enterprise-ish)

### What it is
The veteran of the category. Owned by RealPage. Targets mid-market agencies (50–5,000+ units) with mixed portfolios (residential, HOA, commercial, student housing).

### The actors
Same as DoorLoop but typically with **more roles and finer permissions**: owner portal, resident portal, vendor portal, board-member portal (for HOAs), prospect portal.

### Landlord onboarding 🔎
- Starts with **"Use sample data to see how Buildium handles your real-world tasks"** — a trial experience with pre-populated properties, tenants, and payments. Operators can poke around before committing their own data.
- Real onboarding is phone-based with a dedicated migration specialist (they brag about *"85 % of calls resolved on the first call"*).

### How Buildium's **Workflow Automations** work 🔎
This is their marketing-highlighted feature. Mechanics:
1. Operator defines a trigger (new lease signed, work order created, invoice over $X).
2. Configures a sequence of actions (post a charge, assign a user, send a notification, wait 3 days, escalate).
3. The automation runs server-side on every matching event.
4. Each run is logged to an audit trail.
5. **Testimonial quote from the landing page:** *"I don't have to actually remember to go into Buildium and send communications out. It just puts tasks out of sight, out of mind, and I know it's being done."*

Functionally this is a **codeless Zapier scoped to property-management events**.

### Accounting is the system of record 🔎
Buildium's accounting module does:
- Automatic bank reconciliation (bank feed → match to ledger entries).
- Per-property P&L.
- 1099 e-filing (US tax forms) *"in minutes"*.
- QuickBooks integration if the operator prefers that as the primary GL.

### Rent collection ❔
Card + ACH, same as DoorLoop. Nothing novel in the mechanics; the differentiator is depth of reporting and the ability to handle mixed-use portfolios in one GL.

### What's distinctive
- **Mixed-portfolio support** in one platform (residential + HOA + commercial + student housing).
- **Marketplace of integrations** — a vendor ecosystem.
- **Flexible RBAC** with custom workflow permissions.
- **Phone support with knowledgeable humans** is a real differentiator in B2B SaaS.

---

## 4. RentRedi — "$12/month, unlimited units" (US, flat-fee bet)

### What it is
A landlord-friendly PM tool with a distinctive pricing bet: **$12/mo for everything, unlimited units**. No per-unit scaling.

### The actors
Same as DoorLoop. Added: **tenants can opt in to rent credit reporting** (TransUnion, Experian, Equifax).

### Rent collection with a twist 🔎
Tenants can **opt in to have their on-time rent payments reported to all three major US credit bureaus**. Two downstream effects:
1. Tenant incentive aligns with the landlord's: being late damages their credit.
2. Tenants with little credit history (immigrants, students, young renters) can *build* credit through paying rent.

Mechanically:
- Each successful payment emits an event to a credit-reporting service.
- Missed payments are *not* reported (not negative reporting, just positive-only — a common pattern to stay out of regulatory trouble).

### Bilingual tenant app ✅
**Spanish Tenant App** is in their nav bar. Not a translated marketing page; a separate tenant experience in Spanish. Our analogue for Kenya: English + Kiswahili, picked per tenant.

### What's distinctive
- **Flat price** signals confidence and lowers decision friction.
- **Credit reporting** as a tenant-side carrot.
- **Partner distribution** via NAR (National Association of Realtors) and BiggerPockets (a large investor community). They skip SEO and grow through community.

---

## 5. Baselane — "the bank account that keeps your books" (US, fintech-first)

### What it is
A landlord-focused neobank with PM software bolted on. Banking services provided by **Thread Bank, Member FDIC** (Baselane itself is not a bank, which their legal disclosures make very clear).

### The actors
- Landlord (primary)
- Tenants (indirect — they just pay rent to Baselane routing numbers)
- Thread Bank (behind the scenes)

### How a landlord uses Baselane 🔎
1. Opens a Baselane checking account (KYC via online bank-opening flow).
2. Can create **multiple sub-accounts per property** — separate checking for operating cash, a savings for emergency fund, a dedicated security-deposit account.
3. Each sub-account has its own Visa debit card.
4. Rent collection works via **ACH direct from tenants to Baselane** or via a Pay-Now link; the deposit lands in the property's sub-account automatically.
5. **Transactions auto-categorise** by AI → *"90 % of transactions NEARLY DONE categorized"* is shown as a confidence KPI on the dashboard (screenshot `06-baselane-ui.jpg`).
6. At tax time, categorised transactions + automated bookkeeping produce a Schedule E–ready P&L.

### The clever part 🔎
- Because Baselane **is** the bank, there's no sync layer between banking and bookkeeping. Every transaction is already in the ledger.
- APY on savings scales with how much of the landlord's rent flows through Baselane — a direct engagement incentive (*"An APY bonus is applied to accounts that collect rent via Baselane banking within the prior calendar month."*).

### How this maps to Carols
We can't *be* the bank in Kenya (we'd need a CBK banking licence), but **Paystack sub-accounts per landlord + Paystack transfers** approximate the same flow: money arrives at Paystack, splits to the landlord's bank, reconciliation is automatic. The architectural shape is "the money path and the ledger path are the same path".

---

## 6. TenantPlus — "property management reimagined" (Kenya, modern)

**This is our closest local competitor on craft.** Observation here is deepest because their React bundle is public.

### What it is ✅
A SaaS for Kenyan landlords and agents. Clean, mobile-friendly, modern feel. 30-day free trial. HQ'd in Eldoret (Google Maps link in their JS bundle points there).

### Tech stack ✅
- Marketing site: `www.tenantplus.co.ke` → Vite + React, static on Vercel (Frankfurt region `fra1`).
- App shell: `app.tenantplus.co.ke` → React 18 CRA bundle (`main.248e4fb0.js`, ~1.6 MB).
- API: `admin.tenantplus.co.ke` → unknown framework (not probed).
- Auth: Firebase (env hints: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, etc.) + Google OAuth.
- Monitoring: Sentry.
- Maps: Google Maps JS API.
- HTTP: Axios.

### Landlord onboarding ✅
Observed step-by-step on their signup page:
1. **Marketing landing** → click *"Get started for free"*.
2. Signup form (fields observed):
   - First name (`placeholder="John"`)
   - Last name (`placeholder="Doe"`)
   - **"Who are you?"** button: defaults to *Landlord / Property owner*. Implies there's also a Tenant path (likely different downstream).
   - **Country** dropdown: defaults to 🇰🇪 Kenya (multi-country architecture ready).
   - Email (`placeholder="you@example.com"`)
   - Phone (`placeholder="+254 7xx xxx xxx"`) — E.164 expected.
   - Password (`placeholder="At least 6 characters"`) — minimum 6.
   - **[Sign up with Google]** button — Google OAuth alongside.
3. After signup, the app likely runs an onboarding wizard (confirmed by the existence of `POST /organization/complete-onboarding` in the API), then drops the user in the dashboard.

### What happens inside — the API surface ✅
Reverse-engineered from their JS bundle. The backend lives at `admin.tenantplus.co.ke` and exposes roughly this REST surface (abridged — full list in [`data/observed-api-shapes.md`](./data/observed-api-shapes.md)):

#### Auth
```
POST /auth/login
POST /auth/register
POST /auth/google              # OAuth code → session
POST /auth/logout
POST /auth/refresh             # refresh-token rotation
GET  /auth/me                  # current user
POST /auth/invite              # invite a staff member
GET  /auth/users               # list staff
GET  /auth/roles               # list roles
GET  /auth/invitation/{token}  # resolve an invite
POST /auth/accept-invitation
```
→ bearer-token with refresh is the implied model (standard SaaS pattern). RBAC via `roles`.

#### Organisation (multi-tenant root)
```
GET  /organization
POST /organization/complete-onboarding
GET  /organization/property-owners[/{id}]
GET  /organization/bank-codes          # list of Kenyan banks
GET  /organization/bank-accounts[/{id}]
```
→ They model each **agency/landlord as an organisation** and each **property owner as a nested entity** (so an agency can manage properties owned by many people).
→ They have a **canonical list of Kenyan banks** server-side (likely CBK's list of licensed banks) used for owner payouts.

#### Core
```
GET  /properties[/{id}]
GET  /units[/{id}]
POST /units/synchronize              # bulk sync (bulk-create/update from CSV?)
GET  /leases[/{id}]
GET  /tenants[/{id}]
POST /tenants/bulk/delete            # multi-select delete
GET  /tenants/portal/{token?}        # tenant-facing portal uses same API
GET  /payments[/{id}]
GET  /maintenance-requests
GET  /notifications
```
→ **Same API serves the manager console and the tenant portal.** One backend, two clients.
→ **Bulk ops are first-class.** The product has clearly dealt with the "I have 200 tenants in a spreadsheet" problem.

#### Reports
```
GET /reports/available-periods       # which months have data
GET /reports/consolidated            # bundle report (P&L + rent roll)
```
→ The "available periods" endpoint is a nice UX touch: the UI's month-picker can only select months that actually have data.

### How rent collection probably works ❔
The bundle references `mpesa` and `paybill` in strings, but no `/mpesa/*` or `/paystack/*` endpoints are visible in the JS. Working theory:
- Tenants pay to a **landlord-owned Paybill** out-of-band (not through TenantPlus).
- TenantPlus **records** the payment manually (or via a landlord's manual CSV import) rather than orchestrating it.
- The Manager hits *Add Payment* → picks the lease → enters amount & M-Pesa reference → TenantPlus marks the lease paid.

If this is right, TenantPlus is a **system of record** for payments, not a **payment orchestrator**. That's a huge opening for Carols — we can **initiate** payments via Paystack, not just record them after the fact.

### Water meter readings ❔
The code bundle mentions the entities `meter` and `reading` — they've scaffolded the model — but no `/meter-readings` endpoint is visible. Likely planned, not shipped yet.

### What's distinctive
- **Modern SPA feel** that's rare in Kenyan SaaS.
- **Role picker at signup** (landlord vs tenant on day one).
- **Dark mode out of the box.**
- **Google Sign-In** reduces friction.
- **Organisation / property-owner distinction** supports agencies with multiple owner clients.
- **Multi-country-ready** architecture (country dropdown exists).

---

## 7. Marima — "navigating your rental journey" (Kenya, marketplace + mgr)

### What it is ✅
A broad Kenyan platform combining **free vacancy listings**, **paid property management**, agency services, accommodation booking, and tours & travel on one site. Separate public site (`marima.co.ke`) and manager app (`manager.marima.co.ke`), plus tenant apps on **Google Play** (`co.ke.marima.tenant`) and the **App Store** (`id6802082821`).

### Tech stack ✅
- Public site: static HTML + light JS (jQuery + plugins).
- Manager app: **Laravel + jQuery + Bootstrap 5** server-rendered monolith.
- jQuery-Validate for forms, Toastr for notifications, Summernote rich-text, Chart.js, image-uploader library, `tableToExcel` for exports.
- No SPA, no React/Vue/Next.

### How a landlord/agency uses Marima — the sign-up flow ✅
Observed fields on `/signup`:
1. **Name**
2. **Email**
3. **Phone** (Kenyan)
4. **Region** — dropdown of all 47 Kenyan counties (`region_id`, values 1–47)
5. **Password**
6. CSRF token (Laravel default).
→ After submitting, an **OTP (6-digit SMS)** is sent to the phone. Entered via six `<input type="number">` fields.
→ `/otp-resend` endpoint is available if it times out.

### Pricing flow ✅
Observed packages on `marima.co.ke/manager.html`:
- **LISTING (KES 0)** — Free unlimited vacancy listings, no mgmt tools.
- **LITE (KES 640/mo, 24 units)** — Starter management.
- **STANDARD (KES 1,080/mo, 48 units)** — Everything incl. maintenance.
- **BUSINESS (KES 2,160/mo, 128 units)** — Adds reports + SMS/email notifications.
- Plus / Pro / Enterprise tiers up to 1,024 units (prices not disclosed publicly).

Monthly/yearly toggle on pricing → *"Save 25%"* annual discount.

### Feature list as Marima advertises it ✅
From the manager page, in order:
1. Property & Unit Management
2. Tenant Management
3. Rent Invoicing
4. Payment Tracking (paid / pending / overdue)
5. Maintenance Requests
6. **Caretaker Management** (first-class role)
7. Noticeboard & Announcements
8. Tenant Communication
9. Property Photos & Listings
10. Web & Mobile Access
11. Reports & Insights
12. Email & SMS Notifications

### How rent collection probably works ❔
No M-Pesa or Paystack endpoints are visible in the public code. Combined with the Laravel-monolith architecture, the most likely flow is:
```
Landlord creates Invoice in the manager app
   ▼
Tenant receives SMS/email with the amount due
   ▼
Tenant pays by M-Pesa to the landlord's own Paybill out of band
   ▼
Landlord manually logs the payment in the manager app
   ▼  (OR, in a more automated version:)
Landlord uploads a Safaricom statement CSV → Marima matches payments
```
No evidence they initiate payments. Marima is a **system of record**, not a **payment orchestrator** — same pattern as TenantPlus.

### How a tenant uses Marima ❔
- **Discovery:** free, no-account browsing of listings on `marima.co.ke` (GPS-based or filter-based).
- **Enquiry:** tenant contacts the landlord/agent directly (phone or WhatsApp number shown).
- **Application:** not explicitly a workflow — their marketing emphasises *"direct owner contact"* and *"compare before contacting"*. So the application process may happen offline (WhatsApp, in-person).
- **Resident life:** once a tenant, they can download the **Marima Tenant app** (`co.ke.marima.tenant`) to see invoices, submit maintenance, read noticeboard updates.

### What's distinctive
- **Multi-product mosaic** (listings + mgmt + bookings + travel) — breadth that no global tool attempts.
- **GPS-based discovery and Kenyan rental taxonomy** (bedsitters, shops, godowns, etc.) baked in.
- **Caretaker role** called out explicitly (unlike US tools).
- **Mobile apps on both iOS and Android** — rare for a Kenyan SaaS at this stage.
- **Region-locked signup** — each landlord is tied to one county.

### What's not here
- No visible M-Pesa Paybill reconciliation automation.
- No visible KRA / eTIMS reporting.
- No visible deposit management, e-signing, or screening.
- No visible owner statement generation / owner portal.

---

## 8. Innago — "a new way to manage" (US, free)

### What it is
**Totally free** property-management software for US landlords. Monetises via rent-payment fees and screening passthrough.

### Mechanics ❔
Same core flow as the rest (property → unit → lease → rent collection → maintenance). The novel part is business-model-not-mechanical:
- Software subscription: **$0**.
- Card/ACH processing fees on rent payments: passed to tenant or landlord.
- Tenant screening report: pass-through at cost.
- Vendor marketplace: future revenue stream.

Innago's "REI Grove" is a community add-on — a Facebook-Group-style community for landlords on top of the SaaS, likely for peer support, marketplace deals, and stickiness.

---

## 9. Side-by-side — what happens when a tenant pays rent

| Step                                | DoorLoop / Buildium / RentRedi (US)                          | Baselane (US, fintech)                                         | TenantPlus (KE)                                     | Marima (KE)                                        | **Carols (us)**                                                |
|-------------------------------------|---------------------------------------------------------------|----------------------------------------------------------------|------------------------------------------------------|-----------------------------------------------------|-----------------------------------------------------------------|
| **How tenant initiates payment**    | Clicks Pay Now in portal; picks card/ACH                     | Clicks Pay Now; ACH direct into landlord's Baselane account   | *Likely* pays Paybill out-of-band                   | *Likely* pays Paybill out-of-band                  | Clicks Pay Now; Paystack M-Pesa prompt to phone (or Paybill)   |
| **Rail**                            | Stripe-equivalent (card / ACH)                               | Thread Bank ACH                                                | Safaricom M-Pesa (direct, not orchestrated)         | Safaricom M-Pesa (direct, not orchestrated)        | Paystack → M-Pesa / Card                                       |
| **Who holds the money mid-flight**  | PSP for ~1 day, then landlord bank                           | Baselane (= Thread Bank) sub-account                           | Landlord's bank (never leaves)                      | Landlord's bank (never leaves)                     | Paystack for seconds → landlord's bank via split payment       |
| **How it's confirmed in the app**   | Webhook → "paid" instantly                                   | Transaction lands in sub-account → auto-categorised            | Landlord manually records *OR* CSV import           | Landlord manually records *OR* CSV import         | Paystack webhook → verified → auto-allocated                   |
| **Who allocates it to a charge**    | System (auto-allocates oldest first)                         | System (based on transaction description + rules)              | Manager (often) or system (if automated)            | Manager (often)                                    | System (reference-matched, typo-tolerant)                      |
| **How tenant knows it's done**      | Receipt email/portal                                         | ACH confirmation                                               | Manager has to confirm                              | Manager has to confirm                             | SMS receipt in EN/SW with Paystack ref + new balance           |
| **Landlord payout**                 | ACH 2–5 days                                                 | Already in Baselane                                            | Already in landlord bank                            | Already in landlord bank                           | Instant via split; can also sweep to M-Pesa                    |
| **Tax record**                      | QuickBooks sync                                              | Baselane books                                                 | Manual export                                       | Manual export                                      | KRA MRI (7.5%) auto-report + eTIMS for commercial              |

**Why this table is the whole point:** our wedge vs. the Kenyan competitors is the **"How it's confirmed in the app"** row. They let money arrive out-of-band and then make the manager confirm it. We make Paystack confirm it to us, we match the reference, we SMS the tenant — all automatically. That's the difference between *"software that tracks rent"* and *"software that collects rent."*

---

## 10. Side-by-side — what happens when a tenant submits maintenance

| Step | Modern US tools | TenantPlus | Marima | **Carols** |
|------|----------------|-------------|--------|------------|
| Tenant submits | Portal form with category, description, photos, permission-to-enter | `/maintenance-requests` endpoint exists → likely similar form | Form in Marima Tenant app + web | Same form; PWA works offline, syncs when back |
| Triage | Operator triages; AI may auto-suggest vendor | Operator triages manually | Operator triages manually | Operator triages; caretaker auto-notified if assigned to building |
| Work order | Created from request → assigned to vendor | Likely the same object with a status field | Same | Same |
| Vendor interaction | Portal link to vendor; they update status, upload invoice | Not observed | Not observed | Vendor portal for inv >1 property's work |
| Payment to vendor | Through the platform | Through the platform | Manual | Through the platform (phase 2) |
| Cost allocation | Charged to property's expenses; owner approval if > threshold | Likely similar | Likely manual | Same |
| Tenant feedback | Rating when closed | Likely closed-loop messaging | Likely closed-loop messaging | Same, plus SMS "job done" with the amount if billed-back |

---

## 11. How the manager's day-to-day console works (cross-cutting)

Observed from product screenshots and inferred from API endpoints. A typical manager morning:

```
1. Open the dashboard.
   DoorLoop  / Buildium: Overview tiles — collected this month, outstanding, vacancies, work orders open.
   TenantPlus:           Similar tiles. Dashboard route likely at /dashboard, data from /reports/consolidated.
   Marima:               Server-rendered page with the same signals.

2. Check the Rent Roll for the month.
   - Paid (green), Partial (yellow), Overdue (red), Vacant (grey).
   - Click any row → lease detail → ledger → add payment / send reminder.

3. Triage new applications (if leasing is active).
   - Review submitted applications, screen them (DoorLoop runs this through the platform;
     TenantPlus's endpoint set suggests they do in-app review without integrated screening;
     Marima likely funnels applicants to landlord contact and the application happens offline).

4. Handle maintenance requests.
   - Kanban or list view. Assign vendors or caretakers. Close completed ones.

5. Respond to messages.
   - One inbox threaded by lease or request.

6. Monthly: generate owner statements and send them (via portal or email).
```

Each product is some stylistic variation of this loop. **Where they diverge is the Rent Roll page**: whether it shows live, auto-reconciled truth (DoorLoop, Baselane) or a manager-maintained spreadsheet-with-a-UI (Marima, probably TenantPlus until they ship payment orchestration).

---

## 12. Lessons for Carols in one table

| Observed mechanic                                                | What we do about it                                                |
|-------------------------------------------------------------------|---------------------------------------------------------------------|
| DoorLoop's *"books update instantly when payments land"*         | Payment ↔ ledger is one object. No separate accounting-sync layer.  |
| Buildium's *"Use sample data to see it work"*                    | Seed every new landlord account with one demo property + tenants.  |
| RentRedi's $12 flat                                               | Keep our Lite tier flat-fee, not per-unit, under ~50 units.         |
| RentRedi's Spanish Tenant App                                     | Kiswahili tenant PWA, not just translated marketing.               |
| Baselane's sub-account per property + AI categorisation           | Paystack subaccounts per landlord; auto-allocation by reference.    |
| TurboTenant's state-filter *before* signup                       | Ask county up front — personalises and captures a lead.             |
| TenantPlus's role picker at signup                                | Same.                                                               |
| TenantPlus's `/organization/complete-onboarding` endpoint        | Model org status as a finite state machine; gate the dashboard.    |
| TenantPlus's `/reports/available-periods` endpoint               | Only let users pick months that have data in the picker.            |
| TenantPlus's `tenants/bulk/delete`                               | Multi-select ops in every list of >10 rows.                         |
| Marima's region-locked signup (one county per landlord)          | We allow multi-county portfolios but default to the signup county. |
| Marima's caretaker role in top-level feature list                | Caretaker is a first-class role with its own mobile home screen.   |
| Marima's **manual** rent reconciliation                          | Our wedge: automated Paybill reconciliation + typo tolerance.      |
| TenantPlus's **recording-only** payment model (likely)           | Our wedge: we initiate payments via Paystack.                      |
| All Kenyan tools' absence of KRA / eTIMS                         | Our wedge: monthly MRI 7.5% report + eTIMS for commercial leases.  |
| All Kenyan tools' absence of water meter billing                 | Our wedge: caretaker reads meters on phone (with photo proof).     |
| All tools' presence of the same 12-slot feature nav              | Keep our marketing/feature nav aligned so buyers feel at home.     |

---

## 13. What this document is NOT

- Not a reverse-engineering of their proprietary code. Everything here is from public marketing pages, product pages they sell, and the JS bundles they ship to every visitor.
- Not based on logged-in sessions or trial accounts in their products.
- Not based on the Android or iOS APK contents — those weren't accessible.
- Not a substitute for talking to real Kenyan landlords, agency managers, caretakers, and tenants. Those interviews will change which of these mechanics matter.
