# Tenant & Property Management Software — Competitive Landscape

> **Author:** AI-assisted competitive research for the Carols project
> **Date:** 2026-11-21
> **Target market:** Kenya (primary); global products studied for UX/architecture benchmarks
> **Audience:** Product + engineering team evaluating what to build (and where to differ)
> **Companion plan:** [`TENANT_MANAGEMENT_PLAN.md`](../TENANT_MANAGEMENT_PLAN.md)

---

## 0. TL;DR — the one-pager

| Layer | Winning pattern in 2026 | Implication for Carols |
|---|---|---|
| **Positioning** | "All-in-one" is now table stakes; **agentic AI** (DoorLoop, Buildium Lumina) is the new differentiator | We ship an AI co-pilot in phase 2 (draft notices, categorise M-Pesa inflows, summarise applications) — we don't lead with it at launch |
| **Monetisation** | 3-tier split: **free/freemium** (TurboTenant, Innago, RentRedi), **per-unit SaaS** ($1–3/unit, Buildium/DoorLoop/AppFolio), **take-rate on payments** (Baselane, RentRedi convenience fee) | Kenya can't bear US-style per-unit pricing (KES 100–300/unit max). Mix a **take-rate on M-Pesa collections + free tier for landlords with ≤ 5 units** |
| **Rent collection** | ACH + card + autopay in the US. Nothing meaningful on **M-Pesa Paybill** auto-reconciliation from a global player | **This is our moat.** Nobody abroad does it. Local players (TenantPlus, Marima, Nexorra, Ukweli Code) know it but ship clunky UIs |
| **Tenant UX** | Portal-first: balance, pay-now, maintenance, lease docs — always one tap away | Our tenant PWA must open with "You owe KES X. Pay now." — nothing else |
| **Form design** | Multi-step wizards with resumable drafts, mobile-first, document capture from phone camera | Same. In Kenya a huge fraction of applicants finish on mobile data; keep each step < 50 KB |
| **Local gap** | Kenyan tools market a **feature list** more than a **product**. Dashboards look like admin screens from 2015. One (TenantPlus) nailed dark mode and lite copy; others feel marketplace-y (Marima) | We can win on **craft**: calm UI, bilingual (EN/SW), real receipts in SMS, caretaker-first mobile |
| **Legal moat** | US tools lean hard on FCRA/eviction compliance | Our analogue is **Data Protection Act compliance by default + Business Premises Rent Tribunal (Cap 301) workflows for commercial** |

**The thesis:** No one — globally or locally — has shipped a tenant/property product that is *modern-feeling, bilingual, mobile-first, and built around M-Pesa Paybill reconciliation + Paystack split payments*. That's a defensible wedge for Carols.

---

## 1. How this research was done

### 1.1 Methodology

| Technique | What it gave us | Where used |
|---|---|---|
| **In-app browser observation** (`mcp__Claude_Browser__*`): navigate to a competitor, screenshot, extract page text | Marketing positioning, feature taxonomies, pricing hints, UX of their public funnel | All 7 products below |
| **Google search in Swahili locale** | Discovered the **local** players (TenantPlus, Marima, Nexorra, Ukweli Code, FortyHives) that US-centric review sites never list | Section 3 |
| **Reading public JS bundles + DOM** (in-browser, no reverse-engineering) | Confirmed Tailwind/React stacks, dark-mode patterns, form validation libraries | Where it added signal |
| **REA (reverse-engineering) workflow** — *documented but not executed* | Right tool for **Android APKs** of competitors' mobile apps (JADX decompile, Frida hook network calls to see their actual API shape). Out of scope for this first pass on legal/ethical grounds; see §9 for the playbook | §9 |

### 1.2 Why *not* REA for web SaaS

REA (`E:\rea`) is purpose-built for binaries and mobile. For a competitor's **web product** the browser itself is already the best observation tool: the DOM is live, the JS is unminified enough to skim, and the network tab shows every API call. Spinning up Ghidra to reverse that is overkill and would violate their ToS for no gain over `fetch`-ing their marketing pages.

REA **is** the right tool when we want to learn from a competitor's **Android app** (e.g., how Marima's `.apk` lays out its data model, or which M-Pesa SDK FortyHives embeds). That workflow is captured in §9 as a repeatable playbook; it is **not** run in this document because:

1. Decompiling a commercial app is legal only under narrow interoperability / security-research carve-outs, which vary by jurisdiction. Kenya's Copyright Act allows reverse engineering for interoperability; the Computer Misuse and Cybercrimes Act 2018 restricts "unauthorised access" broadly.
2. Public marketing + web observation is sufficient to answer the product questions at this stage.
3. If we later want the mobile deep-dive, §9 is ready to run under legal sign-off.

### 1.3 Scope

Studied in detail (with screenshots):

| # | Product | Origin | Why it matters |
|---|---|---|---|
| 1 | **DoorLoop** | US | Fastest-growing modern leader; "agentic PM" thesis |
| 2 | **TurboTenant** | US | Freemium king for small landlords (1M+ landlords claim) |
| 3 | **Buildium** (RealPage) | US | Industry veteran, mixed portfolios, enterprise reference |
| 4 | **Innago** | US | Free business model — competitor to our free tier |
| 5 | **RentRedi** | US | $12/month flat (not per-unit) — alternative pricing model |
| 6 | **Baselane** | US | Banking-first (fintech angle) — closest to the Paystack-split-payment idea |
| 7 | **TenantPlus** | Kenya | Local competitor, modern feel |
| 8 | **Marima** | Kenya | Local marketplace + manager, broad surface |

Named but not individually screenshotted: AppFolio, Yardi Breeze, Hemlane, TenantCloud, Rentec Direct, DoorLoop, Nexorra Digital (Kenya), Ukweli Code (Kenya), FortyHives (Kenya), Magnolia/Odoo (Kenya), Boardtac (Kenya).

---

## 2. Product teardowns

Each teardown follows the same template so they're comparable. Screenshots live in [`./competitor-shots/`](./competitor-shots/).

---

### 2.1 DoorLoop — "The #1 rated agentic property management software"

![DoorLoop landing](./competitor-shots/01-doorloop-landing.jpg)

- **URL:** https://www.doorloop.com
- **Captured:** 2026-11-21
- **Headline hierarchy:** H1 = *"The #1 rated agentic property management software"*. Subhead immediately ties together the four core nouns: *accounting, leasing, maintenance, and communication*.
- **Visual language:** Deep electric blue (brand), sans-serif, large type. Cookiebot consent banner takes the fold — a UX miss I'd avoid.

#### Features surfaced (ranked in their order — a proxy for how they sell)

1. **Rent collection** (card/debit/ACH/cash/check) with reminders & late fees, with the pitch *"Books update instantly when payments land"*. **This conflation of payments and books is the whole architectural bet** (Buildium copies it too).
2. **Accounting** (bank sync + QuickBooks integration, customizable chart of accounts, property-level P&L).
3. **Maintenance** (requests → work orders → vendor payment, "AI increasingly taking on the work between them").
4. **Leasing** (syndication to Zillow/Trulia/HotPads, criminal/eviction/employment/credit checks, eSign).
5. **Agentic AI** — called "DoorLoop AI", pitched as acting *inside the same system that holds your money and your leases* with permission boundaries.

#### UX observations

- The landing is a **vertical feature scroll** with alternating left/right product shots — classic SaaS pattern.
- They lean on **portfolio type segmentation** (Residential / Multifamily / Single-Family / Commercial / HOA / Affordable Housing) via a tabbed mock. Buildium does the exact same thing (see §2.3). Tells us: operators self-identify by portfolio type and look for that word on landing pages.
- Support promise is prominent (*"Unlimited support included, Training by phone or Zoom, Data migration"*) — a huge switching-cost unlock for operators leaving spreadsheets.

#### Inferred data model (from feature copy)

```
Property → Unit → Lease → (Charges, Payments, WorkOrders, Documents)
Tenant 1..* ↔ Lease
Owner 1..* ↔ Property (via ownership %) — their "Portfolios" nav implies this
Ledger: double-entry, per-property P&L, QuickBooks sync
```

Matches what we've already designed in `TENANT_MANAGEMENT_PLAN.md` §5 — the ledger, polymorphic documents, and property–unit–lease spine are industry-standard.

#### Pricing

Not visible on landing (behind "Book a Demo" wall). Public data: Starter ~$69/mo for 20 units; Pro ~$109/mo; Premium ~$169/mo — all **per-unit after the tier cap**.

#### Takeaways for Carols

- **Lead with "agentic" framing in phase 2**, not v1. DoorLoop can get away with "AI that moves work forward" because their core is solid; a new product leading with AI reads as hand-wave.
- Their explicit **"it works your way: you set rules and boundaries"** framing is important: operators are nervous about autonomous actions on real money. Our AI features must default to *suggest, then confirm*.
- Their "Books update instantly when payments land" line is the whole promise — **payments ↔ ledger must be one system, not two synced systems.**

---

### 2.2 TurboTenant — "Where landlords go to get it right"

![TurboTenant landing](./competitor-shots/02-turbotenant-landing.jpg)

- **URL:** https://www.turbotenant.com
- **Headline:** Warm, direct — a handshake photo, not a dashboard screenshot. The whole frame is *trust*, not features.
- **Social proof numbers up front:** *1M+ landlords, 2M+ units, $6B+ rent, 4.9+ rating* — they stake everything on scale.
- **Interesting business choice:** two parallel offers in equal font weight — *"Software for the hands-on landlord"* and *"Take property management fully off your plate"*. They've productised both DIY and fully-managed, with the managed service priced as a **flat monthly fee, "you don't pay until you get paid"**.

#### Features surfaced (very DIY-landlord focused)

- Find tenants, screen, create lease, collect rent, in one place.
- **State-specific leases** — a huge US-only lock-in (we'd need "Kenya-standard tenancy agreement" templates as the equivalent).
- Rental marketing (lead capture + listing syndication).
- Messaging, maintenance, "nights and weekends back".

#### UX observations

- No product screenshot above the fold — **unusual for SaaS, deliberate**. The target buyer (a first-time landlord with one house) is intimidated by complex-looking dashboards. Lesson: **our marketing page shouldn't show the manager console** to landlords with one property; show the tenant portal and the bank statement instead.
- "Where are your rentals located? [Select your state]" as a **state filter on the landing page** — doubles as personalization and as a lead-capture hook.
- Quotes are **named + property count** (*"19 Property Landlord"*) → signals "we know people like you".

#### Pricing model

**Freemium.** Core software free; monetised via:
- Rent payment fees (tenant-paid or landlord-paid card/ACH fee).
- **Premium plan ~$139/year** flat for faster payouts, unlimited eSign, bulk messaging.
- Tenant screening pass-through (TransUnion report cost).
- **Fully-Managed service**: flat monthly fee per property, high margin.

#### Takeaways for Carols

- **The emotional read matters at this tier.** A Kenyan landlord with 2 units in Kayole does not want a *"portfolio dashboard"* — she wants *"KES 24,500 received from John, Room 3. Balance: 0."* The brand voice should borrow from here, not from Buildium.
- The dual *DIY + Fully-Managed* play is directly applicable: many Kenyan landlords would gladly pay a flat % for Carols (or a vetted caretaker on Carols) to handle collection and repairs. **Services on top of SaaS** is a real revenue path in Kenya where SaaS subscriptions are hard to sell.

---

### 2.3 Buildium — "Built to Keep You Ahead of What's Next"

![Buildium landing](./competitor-shots/03-buildium-landing.jpg)

- **URL:** https://www.buildium.com
- **Owned by RealPage.** Enterprise lineage.
- **Hero shows an actual product shot** (desktop dashboard + mobile portal on a tablet) — opposite choice to TurboTenant. The target buyer here *wants* to see the depth.
- **Promise "95% Customer Support Satisfaction" and "1 on 1 Call support"** — they're competing on service as much as software.

#### Features surfaced (grouped by vertical navigation)

- **Accounting, Payments, Leasing, Maintenance, Screening, Mobile Apps, Integrations** (tab bar). Tells us the standard taxonomy a buyer in this market expects. **Our feature nav should match** — don't try to invent new category names.
- Portfolio-type segmentation (same as DoorLoop): Residential / Community Associations / Mixed-Use / Multifamily / Single-Family / Student Housing / Commercial / Enterprise.
- **"Automatic bank reconciliation"** and **"1099 e-filing in minutes"** — tax compliance as a feature. Our KES-market analogue: **"KRA MRI auto-report (7.5%)"** and **"eTIMS invoice generation for commercial leases"**.

#### UX observations

- Workflow Automations are a headline feature: *"I don't have to actually remember to go into Buildium and send communications out"*. Automation is sold as *forgetfulness-tolerance* — exactly the frame SMBs respond to.
- Marketplace of integrations as a feature in itself.
- Emphasis on **"Flexible Customization"** of workflows and permissions — tells us enterprise buyers need RBAC + workflow configurability.

#### Pricing

Public: $55/mo starter → $174/mo growth → $375/mo premium, each with per-unit over caps. Tight bundling, demos pushed.

#### Takeaways for Carols

- **The enterprise end of the market cares about workflow automation and audit.** If we ever go after agency-managed portfolios >200 units, that's the lane.
- The explicit *"BASICS → COMPANY → PRICING → FEATURES → COMPARE"* FAQ tab bar at the bottom is a clever way to catch all buyer archetypes on one page.

---

### 2.4 Innago — "A New Way to Manage"

- **URL:** https://innago.com
- Our screenshot caught the page mid-animation (the hero illustration was still loading). What's visible nonetheless:
- Nav: **Features / Property Type / Pricing / Resources / REI Grove (new)**. "REI Grove" is a community add-on — SaaS → community move.
- Positioning: *"Managing properties is really all about managing tenants, and the foundation of a great tenant-landlord relationship is built on communication"* — anchors on *relationship*, not features.

#### Business model

**Totally free for landlords.** Monetises via tenant payment fees + screening report passthrough + optional vendor marketplace fees. This is the most aggressive floor in the market.

#### Takeaways for Carols

- **A free tier is now a competitive moat, not a choice.** Three major competitors (TurboTenant, Innago, RentRedi starter) all give away the core PM software and clip the ticket on payments.
- Implication for Kenya: our take-rate on M-Pesa collections (e.g., ~0.5% on top of Paystack's own fee) replaces a SaaS subscription for landlords with ≤ 10 units. Only landlords past that threshold pay a monthly fee.

---

### 2.5 RentRedi — "Built for landlords who do it all"

![RentRedi features](./competitor-shots/07-rentredi-features.jpg)

- **URL:** https://rentredi.com
- **Pricing claim: $12/mo, unlimited units** — rare in this market. Most charge per unit; RentRedi charges per *landlord*. Rate card competes head-on with TurboTenant's freemium.
- **Partnerships:** NAR (National Association of Realtors) and BiggerPockets (large real-estate investor community) — distribution via community/association, not just SEO.

#### Features surfaced

- Rent collection + **auto-pay + rent reminders** + **2-3 day payout** (fast-settlement is a feature — a subtle fintech angle).
- **Credit reporting for tenants** — tenants can opt in to have rent payments reported to TransUnion/Experian/Equifax. Interesting lever: aligns tenant incentive with on-time payment.
- Listing syndication, applications, screening, e-sign.
- Centralised messaging.
- Maintenance coordination.
- **Spanish Tenant App** — explicit bilingual tenant product. **Our directly-applicable analogue: an English/Kiswahili tenant app.**

#### Takeaways for Carols

- **Bilingual tenant app is a shipping feature, not a Phase-3 nicety.** RentRedi broke it out on their nav bar. For Kenya, EN + SW support in the tenant portal (not just translated marketing) is necessary.
- The tenant-side credit reporting feature is fascinating for Kenya: partnership with **Metropol/TransUnion Kenya** to report on-time rent to CRBs could be a free upsell that tenants value.

---

### 2.6 Baselane — Banking + PM for landlords

![Baselane banking UI](./competitor-shots/06-baselane-ui.jpg)

- **URL:** https://www.baselane.com
- **Positioning:** banking-first. Checking + savings accounts purpose-built for landlords (via Thread Bank, Member FDIC), with bookkeeping, rent collection, tax prep bolted on.
- Of the products studied, **the closest analogue to the Paystack-split-payment architecture** we proposed in `TENANT_MANAGEMENT_PLAN.md` §7.1a: money moves through the platform's banking rail rather than per-landlord Stripe/QBO stitching.

#### The screenshot (above) is revealing

- **Accounts overview** with multiple labelled checking/savings/emergency-fund accounts per landlord entity ("AJ Realty Primary Account").
- **"90% of transactions NEARLY DONE categorized"** — they surface the AI-categorisation accuracy as a dashboard tile. Smart: it both demos the feature and quantifies its utility.
- **Property-specific banking:** each property can have its own virtual sub-account — automated separation of funds per unit.

#### Takeaways for Carols

- The **sub-account-per-landlord** architecture maps 1:1 to **Paystack subaccounts per landlord** (our proposed setup). The UI we build for landlord onboarding should feel like opening a bank account, not configuring an integration.
- "Transactions nearly done categorized" KPI → we should surface **"Payments allocated: 94% automatic"** as a confidence signal on the rent roll.

---

### 2.7 TenantPlus — "Property Management Reimagined" (Kenya)

![TenantPlus landing](./competitor-shots/04-tenantplus-landing.jpg)

- **URL:** https://www.tenantplus.co.ke
- **Tagline:** *"Built for Kenyan landlords and agents"* — up front, correct.
- **Visual language:** green on pale background; clean, modern, bordered pill nav. Switches to dark mode cleanly (we tested — moon toggle, fully dark green theme).
- **CTAs:** "Get started for free" with "30-day free access" and "Secure tenant records" badges.

#### Features surfaced (behind the brief hero)

- **Rent collection and reconciliation** ("track payments instantly and reconcile tenant balances without manual spreadsheets") — the headline feature matches the local pain.
- Positioned as replacing spreadsheets, which is the real adversary in Kenya. (Nobody is switching from Buildium.)

#### UX observations

- The landing page is extremely **lite** — single scroll, almost zero marketing copy. Either early-stage or deliberately minimal.
- Dark mode toggle is a design detail that signals care; most Kenyan competitors don't have one.
- Header is a floating pill, rounded corners, brand mark + wordmark. Looks like a 2025-era Vercel-stack site (likely Next.js + Tailwind + shadcn).

#### Takeaways for Carols

- **TenantPlus is our closest local competitor in craft.** If we ship, we ship against their brand feel.
- Their minimalism works for one page but will feel thin on evaluation. We should over-invest in the **landing dashboard / tenant portal** screenshots and short product tours to differentiate on perceived depth.

---

### 2.8 Marima — "Navigating your rental journey" (Kenya)

![Marima landing](./competitor-shots/05-marima-landing.jpg)

- **URL:** https://marima.co.ke
- **Positioning is sprawling:** six products on one site — Property Listing, Property Management, Real Estate Agency, Marima Booking (hotels/Airbnbs), Property Marketplace, Tours & Travel. The site frames it as *"one connected platform for Kenya"*.
- **Hero:** warm photo (Kenyan woman, aspirational), light theme, bold "Navigating your rental journey".
- WhatsApp CTA + a **Kenyan phone number** in the hero — matches local-trust norms.

#### Features surfaced

- **Free listing for landlords** + a separate **Manager Package** for actual management (classic marketplace → SaaS funnel).
- **GPS-based rental discovery** — tenants search by county/town/estate/street/locality (matches Kenyan mental model, not postcode).
- **Mobile-first ("Download the Marima Manager App")** — Android app is a core channel, not an afterthought.
- Rental-type filters: *bedsitters, apartments, houses, shops, offices, commercial* — the Kenyan rental-stock taxonomy, not the US one.

#### UX observations

- The **"Tenants 1436 / Vacants 4003 / Properties 2669"** live-counter chips are social proof that doubles as marketplace liquidity signal.
- The site aggressively cross-sells 6 products at once, which risks feeling unfocused but demonstrates the *"how Kenyan businesses actually operate"* multi-product habit.

#### Takeaways for Carols

- The **marketplace + management** split (free listing → upgrade to manage) is a proven local funnel. Our Phase 2 should have a public "Available units" page that doubles as a lead-gen magnet.
- **Rental taxonomy** (bedsitters, SQs, maisonettes, 1BR, 2BR, godowns, shops) must be first-class. Buildium's US taxonomy (studio/1BR/single-family/multifamily) doesn't fit.
- **Marima defines the ceiling of scope ambition locally.** We will beat them by being *less*, done better.

---

## 3. The rest — named but not screenshotted

### 3.1 Global

| Product | One-line thesis | What we'd borrow |
|---|---|---|
| **AppFolio** | Enterprise-grade PM (focus: 100+ units, mid-market agencies) | Role scoping; audit trail depth |
| **Yardi Breeze** | Simplified front-end on top of Yardi Voyager's engine | Consistent property-type navigation |
| **Hemlane** | Hybrid: software + local-agent concierge for leasing/maintenance | Flat-fee concierge add-on model |
| **TenantCloud** | SMB-leaning; good tenant portal | Simple tenant inbox |
| **Rentec Direct** | Veteran, strong on trust accounting | Trust-account UX for agencies |
| **DoorLoop** | Covered in §2.1 | — |

### 3.2 Kenya & regional

| Product | URL | What they claim | Honest read |
|---|---|---|---|
| **Nexorra Digital** | nexorradigital.co.ke | "Property management ERP with M-Pesa rent collection, payment allocation engine, maintenance workflows, landlord portal" | Agency/dev-shop building bespoke ERPs. Correctly identifies that **payment allocation** is the hard problem. |
| **Ukweli Code** | ukwelicode.com | "Ready-to-deploy… POS, SACCO, ERP with M-Pesa, PayPal" | White-label template-based; depth unclear |
| **FortyHives** | fortyhives.com | "SaaS-based property and tenant management system" | Early-stage |
| **FAMA** | fama.co.ke | "Tenant management, rent collection, financial reporting, maintenance tracking" | Content-marketing blog; product pages thin |
| **Magnolia / Odoo partner** | magnolia.co.ke | Odoo customisation for PM | Enterprise Odoo module, not SaaS |
| **Boardtac** | boardtac.co.ke | Directory of top PM companies | Content site, not product |
| **moCal** | morispr.com (mentioned) | "Real estate scheduling software" | Scheduling-only niche |

**Overall read on Kenyan tooling:** the market is early. There is no clear leader, no dominant brand, and most landlords still use **spreadsheets + WhatsApp + M-Pesa SMS**. The window to ship a credible default is open.

---

## 4. Cross-cutting patterns & UX themes

Collected from all 7 teardowns. These are the design conventions our product should *either match (so buyers feel at home) or deliberately break (so it feels different)*.

### 4.1 Information architecture — the standard nav

Almost every product in the market uses roughly the same 7 nav items for the **manager console**:

```
Dashboard  Properties  Tenants/Leases  Payments  Maintenance  Reports  Settings
```

**Design decision for Carols:** stick to this. Novelty in nav costs more than it earns. Match the mental model; differentiate inside the screens.

### 4.2 Landing-page archetypes

| Archetype | Example | Hero | Target buyer |
|---|---|---|---|
| **Feature forest** | Buildium, DoorLoop | Dashboard screenshot above the fold | Operators 50+ units |
| **Trust hug** | TurboTenant | Lifestyle photo, no product shot | 1–10 unit DIY landlords |
| **Modern minimal** | TenantPlus | Hero + one line + CTA | Signals craft to peers / investors |
| **Marketplace mosaic** | Marima | Chips of live stats + many services | Mass market, multi-sided |

For Carols we take the **modern minimal** aesthetic but with the **trust hug** copy voice — specifically "Collect rent from M-Pesa into your bank. See what everyone owes. Fix what's broken."

### 4.3 Payment ↔ ledger integration

Every product says it collects rent. The real differentiator is whether the **payment record and the accounting record are the same object, or stitched after-the-fact**. DoorLoop and Buildium brag about instant books updates; Baselane goes furthest (the bank account *is* the ledger).

**Carols architectural decision:** charges and payments live in the same append-only ledger. A payment is not "synced to accounting" — it **is** accounting.

### 4.4 Autopay mental model

- US products: card/ACH autopay = silent recurring debit → "set and forget" marketing.
- Kenya reality: **M-Pesa cannot be debited silently** (user must enter PIN) → autopay is really "scheduled prompt on due date".
- Framing matters. Call it **"Rent Reminder with Pay button"** or **"One-tap rent"** in Kiswahili — not "autopay".

### 4.5 Tenant-portal reduction

The best tenant portals (RentRedi, Baselane) open on one screen with: *balance, pay-now, maintenance, latest message*. Our tenant PWA should **ship with exactly four cards on the home screen** at launch. Resist adding more until a telemetry signal demands it.

### 4.6 Onboarding escape hatches

- "Use sample data to see how it handles your real-world tasks" (Buildium) is a brilliant onboarding trick — no commitment, immediate usefulness.
- **Our analogue:** on landlord sign-up, seed with one sample property, two tenants, a month of mock payments. Clearing it should be a single button.

### 4.7 Pricing taxonomies encountered

| Model | Where seen | Pros | Cons for Kenya |
|---|---|---|---|
| Per-unit/mo | DoorLoop, Buildium, AppFolio | Scales with value | Unaffordable at Kenyan rents |
| Flat/mo | RentRedi ($12) | Easy to sell | Doesn't scale with value |
| Freemium + payment fee | TurboTenant, Innago | Zero-friction growth | Revenue tied to payment volume |
| Bank take-rate | Baselane | Fat margins | Requires banking stack |

**Recommendation for Carols** (same as plan §13):
- **Free forever** for landlords with ≤ 5 units
- **~0.5% take on M-Pesa collections** (on top of Paystack fees) above that
- **Flat KES 500–1,500/mo per 10 units** for agencies that want advanced features (statements, workflow automation, API access)

### 4.8 What nobody does well (= our opportunity space)

1. **M-Pesa Paybill account-number matching with typo tolerance** — every Kenyan tool claims it; none we found publicises how reliable it is.
2. **Caretaker-first mobile UX** (meter readings, lock-outs, status updates from a Tecno).
3. **SMS receipts in Kiswahili** with Paystack/M-Pesa reference included.
4. **Business Premises Rent Tribunal (Cap 301) notice workflows** for commercial leases — the US tools have no model for this.
5. **KRA MRI monthly export** (7.5% residential MRI) + eTIMS for commercial.

Any of those is a crisp, defensible feature. Together, they're a product.

---

## 5. Inferred shared data model

Across all 7 products, the implied schema is remarkably consistent. This confirms our `TENANT_MANAGEMENT_PLAN.md` §5 is on the right track.

```
Organization (the SaaS customer / agency / landlord entity)
 ├── Users (with roles: admin, manager, agent, accountant, caretaker, owner)
 ├── Owners ↔ Properties (ownership %)
 ├── Properties
 │   └── Units (status: vacant/occupied/notice/maintenance/off-market)
 │       └── Listings (for public discovery)
 │           └── Leads / Showings
 ├── Applications (multi-step, resumable drafts, docs, consents)
 │   └── Screening reports
 ├── Leases (unit ↔ tenant(s) ↔ guarantor(s))
 │   ├── Recurring charges
 │   ├── Ledger: Charges & Payments (append-only), PaymentAllocations
 │   ├── Deposits (typed: rent/water/electricity/keys)
 │   └── Documents + Signatures
 ├── Maintenance requests → Work orders → Vendors
 ├── Inspections (move-in / periodic / move-out)
 ├── Expenses (per property)
 ├── Owner statements (monthly)
 ├── Messages (threaded) + Notifications (multi-channel)
 ├── AuditLog (every create/update/delete)
 └── Documents (polymorphic attach)
```

The two **Kenya-specific additions** we add in `TENANT_MANAGEMENT_PLAN.md` §4.19 & §4.20 — **meter readings** and **KRA/eTIMS tax reports** — are not present in any studied product. That's where we have room to look native, not imported.

---

## 6. Market gaps specifically for Kenya

Combining the §4.8 opportunity space with the Kenya-specific context from the plan:

| Gap | Nobody does well | Why Carols can |
|---|---|---|
| **One-tap rent on M-Pesa with the reference pre-filled** | Local tools make tenants type Paybill + account no. each month | Paystack-generated per-lease payment link in every SMS reminder |
| **Caretaker mobile UX** | Local tools expect a laptop manager | PWA designed for a Tecno Spark, offline-tolerant meter readings |
| **Kiswahili SMS receipts + reminders** | Everyone sends English only | i18n from day one with real templates vetted by a native speaker |
| **CBK-compliant money flow** | Many local tools quietly aggregate rent into a pool account (illegal without licence) | Paystack split payments → each landlord's own bank |
| **KRA MRI report (7.5%) + eTIMS** | Tax lives outside the product | Monthly rental-income report with 20th-of-month reminder |
| **Data Protection Act by default** | Many sites collect ID copies with no privacy notice | DPIA-ready, consent-logged applications; ODPC registration ready |
| **Business Premises Rent Tribunal notices** | Nobody has templates for Cap 301 controlled tenancies | Ship with the right notice forms for shop/office leases |
| **Commercial withholding tax handling** | A manual mess for landlords with corporate tenants | "Rent received + WHT certificate" as a single payment event |

---

## 7. What this means for Carols — concrete product decisions

### 7.1 What we copy (because it's industry consensus)
- 7-item manager nav (dashboard / properties / leases & tenants / payments / maintenance / reports / settings).
- Property → Unit → Lease → Ledger spine with polymorphic documents, append-only payments, allocation to oldest charges first.
- Multi-step resumable application wizard.
- Role-based access control with property scoping.
- Clean tenant portal with 3–4 cards and "Pay now" primary CTA.
- Lease templates with merge fields and simple e-signature.

### 7.2 What we change (because the market gap is real)
- **Payment-first UX.** Home dashboard opens on the rent-roll month, not an abstract "overview".
- **Bilingual at the data layer** (per-tenant `language_preference`), not just translated marketing.
- **Caretaker role** as a first-class user with a dedicated mobile home screen.
- **M-Pesa Paybill reconciliation** engine with typo-tolerant matching (BillRef `kila 101` → unit `KIL-A101`).
- **Paystack split payments** to landlord bank accounts by default.
- **KRA MRI + eTIMS** monthly report builder.
- **Water meter billing** module (photo-backed readings).
- **Data Protection Act consent capture** from first application page, with version + IP + timestamp.

### 7.3 What we explicitly don't build v1
- Tenant credit reporting (requires CRB partnership — phase 3).
- Listing syndication (Property24, BuyRentKenya) — phase 3.
- Mobile native app — PWA first.
- Integrated tenant screening (IPRS/CRB check) — phase 2 with KYC provider.
- Full double-entry accounting — ledger yes, GL export yes, chart of accounts later.
- Agentic AI — phase 2, and only with explicit "suggest → confirm" UX.

### 7.4 Positioning

Draft hero:

> **Collect rent from M-Pesa, into your bank, on time.**
> Carols is a property manager for Kenyan landlords. List your units, let tenants pay by Paybill or Pay Now, and see at a glance who owes what. Free for up to 5 units.

Compare to DoorLoop's agentic blue and TurboTenant's handshake — ours is **the one line of truth the landlord wants to hear.**

---

## 8. Risks & non-obvious concerns surfaced in the research

1. **Regulatory**. Baselane makes very clear it's a *"financial technology company, not an FDIC-insured bank"*. Our analogue: we are not a payment service provider — Paystack is. Our T&Cs must mirror this to avoid CBK exposure.
2. **FCRA-equivalent risk**. US tools shoulder enormous compliance baggage around tenant screening. Kenya's equivalent is the Data Protection Act + the Credit Reference Bureau Regulations (for CRB checks). We must obtain and log explicit consent; adverse decisions must have a reason trail.
3. **"All-in-one" is a trap for MVPs.** DoorLoop and Buildium can afford it because they have 10-year codebases. Our MVP should ship 60% of the surface and 100% of the rent-collection depth, not the reverse.
4. **Agentic AI is table-stakes marketing now**. By late 2026 both DoorLoop and Buildium are leading with "AI you control". We don't need to match this at launch but we **must** have a concrete AI roadmap in investor conversations, or we look behind.
5. **Marima's breadth is a warning sign, not a model**. Six products on one site = no product is great. We ship one.

---

## 9. REA workflow for mobile-app competitive intelligence

For when we later want to understand **how Marima's Manager App or FortyHives's Android app actually work on the wire**.

> ⚠️ **Legal gate before running this.** Kenya's Copyright Act (sections on reverse engineering) permits decompilation for interoperability; the Computer Misuse and Cybercrimes Act 2018 prohibits unauthorised interference with a computer system. Reverse-engineering an app you obtained lawfully, for competitive analysis on your own device, with no authentication bypass, is a grey area globally — get legal sign-off per target. Do **not** attempt against anything behind a paywall or that requires credential theft. This playbook assumes publicly downloadable APKs and self-registered test accounts.

### 9.1 Step 1 — Obtain the APK

```powershell
# From a Google Play mirror like APKPure / APKMirror, or by exporting from a rooted test device.
# Keep the APK in its own quarantine folder.
mkdir E:\research\marima-apk
# Download foo.apk into E:\research\marima-apk\
```

### 9.2 Step 2 — Static decompile with REA + JADX

```powershell
cd E:\rea
# REA's reverse-engineer-anything skill drives JADX
npx rea-agents setup           # if first run
# JADX analysis session targeting the APK
```

In REA's agent conversation:
> "Load `E:\research\marima-apk\marima.apk` with JadxProvider. Decompile to Java. Pull strings for `paystack`, `mpesa`, `/api/`, `baseUrl`, `Authorization`."

Expected signal:
- **Hardcoded API base URLs** → their backend topology.
- **M-Pesa SDK identifiers** (`com.safaricom.*`, `daraja`, `paybill`) → which rail they use.
- **Paystack / IntaSend / Pesapal SDKs** → aggregator stack.
- **DTO class names** → their data model (confirms or contradicts §5).

### 9.3 Step 3 — Runtime observation with Frida

- Install Frida gadget / hook Frida against the app on a test Android device (emulator or rooted dev phone).
- Hook `okhttp3.OkHttpClient` or `HttpURLConnection` to log every outbound request.
- See the actual API shape: which endpoints, which auth scheme (JWT / API key), which payloads.

REA's `bridge/native/rea_lldb_tracer.py` is for native binaries; for Java apps the Frida workflow is what you want (it's documented in `.agents/skills/reverse-engineer-anything/references/android-applications.md`).

### 9.4 Step 4 — Network capture

- Route traffic through `bridge/mitmproxy/capture.py`, which REA ships for packet capture labs.
- Capture a full rent-payment flow (log in → view balance → pay → receipt).
- The sequence of HTTP calls tells you exactly how they model the operation.

### 9.5 Step 5 — Write-up

Capture into `research/mobile-teardowns/<app>.md`:
- API endpoints seen.
- Auth model.
- DTO schemas (abbreviated).
- Any client-side risk markers (hardcoded secrets, unpinned certs — do **not** disclose publicly; use only to inform our own threat model).
- Observations on UX flows (how many taps to pay, what the receipt looks like, offline behaviour).

### 9.6 When this is worth doing
- Before a major v2 pivot where we think a competitor has solved a specific hard problem (e.g. Paybill matching accuracy).
- Never routinely. Web observation + user interviews are 90% of the value at 10% of the risk.

---

## 10. Sources

Each captured on 2026-11-21 via the in-app browser (`mcp__Claude_Browser__*`). Screenshots in [`./competitor-shots/`](./competitor-shots/).

| # | Product | URL | Screenshot |
|---|---|---|---|
| 1 | DoorLoop | https://www.doorloop.com | `01-doorloop-landing.jpg` |
| 2 | TurboTenant | https://www.turbotenant.com | `02-turbotenant-landing.jpg` |
| 3 | Buildium | https://www.buildium.com | `03-buildium-landing.jpg` |
| 4 | TenantPlus (Kenya) | https://www.tenantplus.co.ke | `04-tenantplus-landing.jpg` |
| 5 | Marima (Kenya) | https://marima.co.ke | `05-marima-landing.jpg` |
| 6 | Baselane | https://www.baselane.com | `06-baselane-ui.jpg` |
| 7 | RentRedi | https://www.rentredi.com | `07-rentredi-features.jpg` |
| 8 | Innago (screenshot captured mid-load; not included) | https://innago.com | — |

Secondary references (not individually captured): Google search for *"best tenant management software Kenya 2026"* returned Boardtac, Marima, Ukweli Code, FAMA, Magnolia Odoo partner, moCal, FortyHives, TenantPlus, Nexorra Digital.

---

## 11. Open follow-ups

- [ ] Download Marima's Android app and run the §9 playbook (legal sign-off first) — targets: Paybill matching logic, API auth, offline behaviour.
- [ ] Interview 5 Kenyan landlords (mix of 1-unit, 10-unit, 100-unit) to validate that the §7.2 feature list matches their real pain, not our guesses.
- [ ] Build a 20-minute Loom tour of what our Phase 1 would look like, in Kenyan context, using the TenantPlus visual bar + the DoorLoop payment-flow depth.
- [ ] Test Paystack's live KES support end-to-end with a pilot landlord before baking the split-payment flow into the core.
- [ ] Verify tax rates (MRI 7.5%, VAT 16%) against the most recent Finance Act before writing any report.
