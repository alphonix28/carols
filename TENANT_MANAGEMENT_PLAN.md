# Tenant & Property Management Platform — Product & Technical Plan

> Status: Draft v2 (Kenya edition) · Date: 2026-11-21
> Target market: **Kenya** — currency **KES**, primary payment rail **M-Pesa**, languages **English + Kiswahili**.
> Payment provider: **Paystack (Kenya)** — M-Pesa, cards and payouts through one integration; direct Safaricom Daraja is an optional add-on for landlords who already have their own Paybill.
> ⚠️ Tax rates, legal thresholds and API details below reflect our understanding as of late 2026 — confirm with KRA, an advocate and the provider docs before launch.
>
> Purpose: Define everything involved in building an application where **property owners/managers** list properties and units, **prospective tenants** apply online, and the business can **track leases, rent payments, maintenance, documents and communication** in one place.

---

## Table of Contents

1. [Goals & Scope](#1-goals--scope)
2. [User Roles & Permissions](#2-user-roles--permissions)
3. [The Tenant Lifecycle (end-to-end)](#3-the-tenant-lifecycle-end-to-end)
4. [Feature Modules (detailed)](#4-feature-modules-detailed)
   - 4.1 Properties & Units
   - 4.2 Public Listings / Vacancy Marketing
   - 4.3 Rental Applications
   - 4.4 Screening & Approval
   - 4.5 Leases
   - 4.6 Rent, Billing & Payments
   - 4.7 Deposits
   - 4.8 Maintenance Requests
   - 4.9 Inspections (move-in / move-out)
   - 4.10 Documents & E-signature
   - 4.11 Communication & Notifications
   - 4.12 Tenant Portal
   - 4.13 Owner Portal & Statements
   - 4.14 Accounting & Expenses
   - 4.15 Reports & Dashboards
   - 4.16 Move-out & Turnover
   - 4.17 Vendors
   - 4.18 Settings & Configuration
   - 4.19 Water & Utility Billing (Kenya)
   - 4.20 Rental Income Tax (KRA) Support
5. [Data Model](#5-data-model)
6. [Status Workflows (state machines)](#6-status-workflows-state-machines)
7. [Payments Deep-Dive](#7-payments-deep-dive)
8. [Security, Privacy & Compliance](#8-security-privacy--compliance)
9. [Recommended Tech Stack](#9-recommended-tech-stack)
10. [Screens / Pages Inventory](#10-screens--pages-inventory)
11. [API Surface (outline)](#11-api-surface-outline)
12. [Background Jobs & Automations](#12-background-jobs--automations)
13. [Phased Roadmap](#13-phased-roadmap)
14. [Testing Strategy](#14-testing-strategy)
15. [Open Questions / Decisions Needed](#15-open-questions--decisions-needed)

---

## 1. Goals & Scope

### Primary goals
| # | Goal | Success looks like |
|---|------|--------------------|
| G1 | Tenants can apply online through our app | Applicant completes a multi-step form, uploads documents, pays an (optional) application fee, and gets a confirmation |
| G2 | All application & tenant data is saved securely | Data stored in a relational DB, files in object storage, sensitive fields encrypted, full audit trail |
| G3 | Owners/managers can list all their properties & units | Portfolio view → property → units, with occupancy and vacancy status |
| G4 | We can see who has paid and who hasn't | Rent roll showing, per unit/month: amount due, paid, balance, days late, with reminders and late fees |
| G5 | Everything associated with renting is handled | Leases, deposits, maintenance, inspections, documents, communication, reports |

### Out of scope for v1 (candidates for later)
- Full double-entry general ledger / tax filing
- Short-term (nightly) rentals / channel managers (Airbnb etc.)
- HOA / condo association management
- Native mobile apps (start with a responsive web app / PWA)

### Target market: Kenya — how renting actually works here
The product must match local practice, not a US-style rental app:

| Topic | Kenyan norm → product implication |
|-------|-----------------------------------|
| **Payment** | The vast majority of rent is paid via **M-Pesa** (Paybill/Till), then bank deposit/transfer, then cash. → M-Pesa Paybill with **account number = unit code** is the #1 feature; auto-reconciliation is essential. |
| **Due date** | Rent paid **monthly in advance**, usually due on the **1st with grace to the 5th** (some use 10th). → Default due day 1, grace 5 days, configurable. |
| **Deposit** | Typically **1–2 months' rent**, plus separate **water deposit** and sometimes **electricity deposit** (for postpaid meters). → Multiple deposit types per lease. |
| **Move-in cost** | First month's rent + deposit(s) + sometimes **agency/letting fee** (often ~50–100% of one month, paid by the tenant or the landlord). → Configurable move-in invoice. |
| **Extra charges** | **Water (sub-metered, billed per unit)**, **garbage collection**, **service charge** (apartments/gated estates), security, parking. → Recurring charges + metered water billing (§4.19). |
| **Electricity** | Mostly **KPLC prepaid token meters** per unit (tenant buys own tokens) — sometimes a shared/postpaid meter that the landlord re-bills. → Store meter numbers per unit; optional re-billing. |
| **People on site** | A **caretaker** (and watchmen) lives on site, collects complaints, shows vacant units, sometimes receives cash. → Caretaker role with a simple mobile view. |
| **Screening** | Most tenants have **no usable credit score**. Screening = **National ID**, employer/pay slip, **M-Pesa or bank statements**, previous landlord reference, next of kin. → Document-based screening first; CRB checks optional later. |
| **Addresses** | Kenyans give locations by **County → Sub-county/Town → Estate/Area → Road → Landmark**, not postcodes. → Address model + map pin. |
| **Notice period** | Usually **1 month** written notice by either party for periodic tenancies. → Default notice period 30 days. |
| **Agreement** | Often a short "tenancy agreement" rather than a full lease; many small landlords have none. → Provide ready Kenyan templates in English and Kiswahili. |
| **Phone-first** | Tenants use phones (many on Android with limited data). SMS still beats email. → Mobile-first PWA, light pages, **SMS as the default notification channel**, WhatsApp second. |
| **Phone format** | `+254 7XX XXX XXX` / `+254 1XX XXX XXX`. → Normalise to E.164 (`2547…`), which M-Pesa APIs also require. |
| **Currency** | **KES**, whole shillings in practice. → Store integer cents anyway; display without decimals. |

---

## 2. User Roles & Permissions

| Role | Who | Can do |
|------|-----|--------|
| **Super Admin** | Platform operator (us) | Manage organizations, billing plans, global settings, support access |
| **Organization Admin** | Property management company owner | Everything inside their organization; invite staff; configure settings |
| **Property Manager** | Staff member | Manage assigned properties: listings, applications, leases, payments, maintenance |
| **Leasing Agent** | Staff member | Listings, showings, applications, screening — no financial edits |
| **Accountant** | Staff/bookkeeper | Payments, charges, expenses, reports — read-only on applications |
| **Caretaker** | On-site staff | Mobile view: log maintenance issues, update unit status, show vacant units, record cash received (requires manager confirmation), read water meters |
| **Owner (Landlord)** | Person who owns the property (may be different from the manager) | Read-only view of their properties, income, expenses, statements; approve large repairs |
| **Applicant** | Prospective tenant | Create account, fill & submit application, upload docs, track application status |
| **Tenant** | Active resident on a lease | View lease, pay rent, see balance/receipts, submit maintenance, message manager |
| **Co-applicant / Guarantor** | Roommate or co-signer | Fill own section of an application, sign lease/guarantee |
| **Vendor** | Plumber, electrician, cleaner | View & update assigned work orders, upload invoices/photos |

**Implementation:** Role-Based Access Control (RBAC) + **scoping** (a manager only sees properties assigned to them; an owner only sees properties they own; a tenant only sees their own lease). Every query is filtered by `organization_id` (multi-tenant SaaS isolation).

> ⚠️ Naming note: in SaaS, "tenant" also means a customer organization. In this codebase use **`organization`** for the SaaS customer and **`tenant`/`resident`** only for renters to avoid confusion.

---

## 3. The Tenant Lifecycle (end-to-end)

```
 Owner adds Property ─► adds Units ─► Unit marked Vacant ─► Listing published
                                                              │
                                                              ▼
                     Prospect views listing ─► (optional) books Showing
                                                              │
                                                              ▼
                   Applicant starts Application ─► adds co-applicants/guarantor
                          ─► uploads ID, pay slips, references ─► pays app fee ─► Submits
                                                              │
                                                              ▼
           Manager reviews ─► Screening (credit / background / references / income check)
                                                              │
                                   ┌──────────────────────────┼─────────────────────┐
                                   ▼                          ▼                     ▼
                               Approved              Approved w/ conditions       Denied
                                   │                (higher deposit/guarantor)  (adverse action notice)
                                   ▼
             Lease generated from template ─► e-signed by tenant(s) + manager/owner
                                   │
                                   ▼
          Move-in charges (deposit + first month) paid ─► Move-in inspection ─► Keys handed over
                                   │
                                   ▼
          ACTIVE TENANCY: monthly rent invoices ─► payments ─► receipts ─► reminders ─► late fees
                          maintenance requests ─► work orders ─► vendors
                          notices, messages, document storage, renter's insurance tracking
                                   │
                                   ▼
          Lease nearing end (60/90 days) ─► Renewal offer (new rent) ─► Renew ──► loop back to Active
                                   │                                   
                                   └─► Notice to vacate ─► Move-out inspection ─► Deposit deductions
                                          ─► Deposit refund / final balance ─► Unit turnover ─► Vacant
```

---

## 4. Feature Modules (detailed)

### 4.1 Properties & Units
- **Property**: name, type (apartment block, single-family house, townhouse, commercial, mixed-use), address + geo-coordinates, owner(s) with ownership %, assigned manager, year built, photos, amenities (parking, gym, pool, security, water/borehole, backup power, lift), policies (pets, smoking), notes.
- **Unit**: unit number/label, floor, bedrooms, bathrooms, size (sq ft / m²), market rent, deposit amount, furnished flag, unit-level amenities, photos, utility meter numbers, status (`vacant`, `occupied`, `notice_given`, `under_maintenance`, `off_market`).
- Single-family homes = property with exactly one unit (keeps the model uniform).
- Bulk import of properties/units via CSV.
- **Portfolio view**: list all properties of an owner/organization with counts — total units, occupied, vacant, occupancy %, monthly rent potential vs. collected.
- Filters & search: by owner, location, status, rent range, bedrooms.
- Map view of properties.

### 4.2 Public Listings / Vacancy Marketing
- Auto-generated public listing page for each vacant unit (SEO-friendly URL, photos, description, rent, deposit, availability date, amenities, map).
- Public "Available Units" page per organization (embeddable on their own website).
- "Apply Now" button → starts an application linked to that unit.
- Optional: syndication to listing sites (Zillow/Apartments.com in US; Property24/BuyRentKenya/Jiji etc. regionally) — phase 3.
- Lead capture form ("I'm interested") + showing scheduler (pick a time slot; manager confirms; reminders).
- Track lead source (website, referral, social, walk-in) for marketing reports.

### 4.3 Rental Applications (core requirement)
**Multi-step form, saved as draft at each step (applicant can return later):**

1. **Unit & move-in** – desired unit, move-in date, lease term (6/12/24 months), number of occupants.
2. **Personal info** – full legal name (as on ID), date of birth, phone (M-Pesa number), email (optional — many applicants don't use email), **National ID number** (citizens) / **Alien ID** or **passport** (foreigners), **KRA PIN** (required for commercial tenants & companies; optional for residential), current location (county/estate/landmark).
   - Company tenants: company name, **registration number (CR12 / certificate of incorporation)**, KRA PIN, directors, contact person.
3. **Residence history** – current & previous addresses (last 2–3 years), landlord name/contact, rent paid, reason for leaving, duration.
4. **Employment & income** – employer, position, employer contact, start date, monthly income, other income (business, pension, support); self-employed details.
5. **Occupants** – other adults (each becomes a co-applicant who must complete their own section), children (names/ages).
6. **Pets** – type, breed, weight, number, vaccination proof.
7. **Vehicles** – make, model, plate (for parking allocation).
8. **References** – personal/professional references.
9. **Emergency contact / next of kin.**
10. **Background questions** – evictions, broken leases, criminal convictions, bankruptcy (follow local fair-housing law about what may be asked).
11. **Document uploads** – National ID (front & back) / passport, passport photo, latest **3 pay slips** or **3–6 months' M-Pesa statement** (PDF from the M-Pesa app/Safaricom) or bank statement, employment/introduction letter, previous landlord reference, KRA PIN certificate (if required); business permit & CR12 for commercial tenants.
12. **Guarantor** (optional/required by policy) – invites guarantor by email/SMS to complete their own section.
13. **Consents** – authorization for background/credit check, data-processing consent (privacy policy), terms acceptance, e-signature of application.
14. **Application / booking fee** – optional; paid through **Paystack** (M-Pesa prompt on the applicant's phone, or card). Many Kenyan landlords instead take a refundable **booking deposit** to hold a unit — support both, and show clearly whether it is refundable.
15. **Review & submit.**

**Features:**
- Configurable application form per organization (toggle sections, required fields, custom questions).
- Auto-save drafts; resume via magic link.
- Mobile-friendly; file upload from phone camera.
- Duplicate detection (same email/ID applying multiple times).
- Applicant dashboard: status tracker (`Submitted → Under review → Screening → Decision`).
- Manager inbox: list of applications per unit, sortable, with a **completeness score** and **income-to-rent ratio** auto-calculated (e.g., income ≥ 3× rent).
- Internal notes & comments, assign reviewer, activity history.
- Compare multiple applicants for the same unit side-by-side.
- Waitlist when unit is taken.

### 4.4 Screening & Approval
- **Checklist-based manual screening** (v1): verify ID, call employer, call previous landlord, verify income from documents.
- **ID verification (v2)**: check name ↔ ID number against **IPRS** (Integrated Population Registration System) through a licensed KYC provider (e.g., Smile ID, IDAnalyzer-type local resellers), plus a selfie/liveness match.
- **KRA PIN validation**: confirm a PIN is valid and matches the name (via KRA/iTax checker or a KYC provider).
- **Credit reports (v3, optional)**: licensed CRBs — **Metropol, TransUnion Kenya, Creditinfo Kenya** — via their APIs, only with the applicant's written consent. Few tenants have meaningful history, so treat this as a supplement.
- **M-Pesa statement analysis (v2)**: parse the uploaded M-Pesa PDF statement to estimate regular monthly inflows and existing obligations (e.g., Fuliza/loan repayments) — a strong income signal in Kenya. Statements are password-protected PDFs; the applicant enters the code they received by SMS.
- Configurable **screening criteria** per organization (min income ratio, min credit score, no evictions in X years) — shown to applicants up-front for fair-housing consistency.
- Decision: **Approve**, **Approve with conditions** (extra deposit, guarantor required), **Deny**.
- Denial → polite decline message with the reason recorded internally (and shared with the applicant on request, as the Data Protection Act lets them ask about automated or data-based decisions).
- Auto-notify applicant of decision; on approval, trigger lease creation and hold the unit; auto-decline/notify other applicants for that unit (optional).

### 4.5 Leases
- Lease record: unit, tenant(s), guarantor(s), start/end dates, type (fixed-term / month-to-month / periodic), rent amount, due day, grace period, late fee rule, deposit, recurring charges (parking, service charge, water, garbage, pet rent), utilities responsibility, special clauses.
- **Lease templates** with merge fields (`{{tenant_name}}`, `{{rent_amount}}`, …) → generated PDF.
- **E-signature** (built-in simple signing or DocuSign/Dropbox Sign/BoldSign integration), with signing order and audit certificate.
- Addenda (pet addendum, parking, house rules).
- **Renewals**: alerts at 90/60/30 days; renewal offer with new rent; tenant accepts/declines in portal; generate renewal lease.
- **Rent increases**: scheduled change with required notice period.
- Lease end: month-to-month rollover or move-out.
- Lease history per unit and per tenant.

### 4.6 Rent, Billing & Payments (core requirement — "see if they have paid")
- **Charges ledger per lease** (every amount owed is a charge; every payment is a credit): rent, deposit, fees, utilities, late fees, damages, credits/concessions.
- **Recurring charge engine**: automatically post rent and recurring charges on the due date (or N days before, as an invoice).
- **Proration** for partial first/last months.
- **Invoices & receipts**: auto-generated PDF/email/SMS.
- **Payment methods (Kenya)** — in order of priority:
  1. **M-Pesa via Paystack** — tenant taps *Pay rent* in the portal or on an SMS payment link → Paystack sends an **M-Pesa prompt (STK Push)** to their phone → they enter their PIN. The payment carries our **reference**, so it matches the lease automatically — no typing account numbers.
  2. **Card (Visa/Mastercard) via Paystack** — useful for diaspora payers and corporate cards; saved card authorisations allow true autopay.
  3. **Paystack payment link per lease** — a permanent link (`pay.ourapp.co.ke/KIL-A101`) sent by SMS/WhatsApp; opens Paystack checkout with amount pre-filled.
  4. **Landlord's own M-Pesa Paybill (optional, phase 2)** — for landlords whose tenants already pay to an existing Paybill with **account number = unit code**; connected via Safaricom Daraja C2B and auto-matched.
  5. **Bank deposit / transfer** — recorded from a statement CSV import or manually.
  6. **Cash / cheque** — recorded manually (caretaker records → manager confirms) with an SMS receipt. Discourage cash; it causes disputes.
- **Recurring payment** for tenants:
  - **M-Pesa**: on the due date we trigger a Paystack M-Pesa charge to the tenant's phone (they still approve with their PIN — M-Pesa can't be debited silently).
  - **Card**: Paystack *charge authorization* on the saved card = true autopay (tenant opts in).
  - Tenants using **M-Pesa Ratiba** / bank standing orders to a landlord Paybill are simply reconciled.
- **Partial payments** & payment allocation order (oldest first; fees before rent or vice-versa — configurable).
- **Overpayments** → tenant credit carried forward.
- **Late fees**: flat or percentage, after grace period, one-time or daily (with cap) — automated; must respect local legal limits.
- **Reminders**: before due date, on due date, after due date — **SMS first** (with Paybill + account number in the message), WhatsApp and email optional; English or Kiswahili per tenant preference. Example:
  > *Habari John, rent for A101 (KES 25,000) is due 01/12. Pay via M-Pesa Paybill 123456, Account KIL-A101. Balance: KES 25,000.*
- **Rent roll / Payment status board**:

  | Unit | Tenant | Due | Paid | Balance | Status | Days late | Last payment |
  |------|--------|-----|------|---------|--------|-----------|--------------|
  | A-101 | J. Doe | 25,000 | 25,000 | 0 | ✅ Paid | – | 2026-11-01 |
  | A-102 | M. Ali | 25,000 | 10,000 | 15,000 | 🟡 Partial | 5 | 2026-11-03 |
  | A-103 | — | — | — | — | ⚪ Vacant | – | – |
  | B-201 | K. Otieno | 30,000 | 0 | 30,000 | 🔴 Overdue | 20 | 2026-10-02 |

- **Delinquency / arrears report** with aging buckets (0–30, 31–60, 61–90, 90+ days).
- Payment plans for tenants in arrears.
- Refunds, reversals, bounced payments (NSF fee) handling.
- **Reconciliation**: match incoming bank/M-Pesa transactions to leases automatically by reference; unmatched queue for manual matching.
- Tenant-facing: balance, history, download receipts, pay now.

### 4.7 Security Deposits
- Track each deposit type held per lease: **rent deposit**, **water deposit**, **electricity deposit**, key/remote deposit (amount, date received, where held).
- Kenya has no general statutory deposit cap, interest or refund deadline for most residential tenancies — the **tenancy agreement governs**, so the agreement template must state the deposit terms and refund period (e.g., within 30 days of handover).
- Common dispute: tenants "using the deposit as last month's rent". Make it a configurable policy and show it clearly in the agreement.
- Refunds: if the deposit was paid through Paystack recently, use the **Paystack Refund API**; otherwise pay out with a **Paystack Transfer** to the tenant's M-Pesa number or bank account, with an SMS confirmation.
- Move-out: itemized deduction statement (linked to move-out inspection photos), refund within legal deadline, generate deposit disposition letter.

### 4.8 Maintenance Requests
- Tenant submits request: category (plumbing, electrical, appliance, pest, structural, other), description, priority/emergency, photos/videos, permission to enter, preferred times.
- Manager triages → creates **work order** → assigns staff or vendor → schedules.
- Statuses: `new → acknowledged → scheduled → in_progress → completed → closed` (+ `on_hold`, `cancelled`).
- Cost tracking: labor, materials, vendor invoice; bill-back to tenant if tenant-caused.
- Owner approval required above a threshold amount.
- Tenant notified at each step; rates the job when done.
- **Preventive maintenance** schedules (e.g., quarterly HVAC/generator service, annual fire extinguisher check, water tank cleaning).
- Emergency escalation (after-hours contact).

### 4.9 Inspections
- Move-in, periodic, and move-out inspections using a room-by-room checklist template.
- Condition rating per item + photos + notes; tenant signs move-in report.
- Side-by-side move-in vs move-out comparison → drives deposit deductions.

### 4.10 Documents & E-signature
- Central document store per property / unit / lease / tenant / application.
- Types: lease, addenda, IDs, pay slips, notices, inspection reports, receipts, insurance certificates, compliance certificates.
- Access control per document (internal-only vs. shared with tenant vs. shared with owner).
- Expiry tracking (e.g., renter's insurance, fire certificate) with reminders.
- Virus scanning on upload; file type/size limits.

### 4.11 Communication & Notifications
- Channels: in-app, email, SMS, WhatsApp (optional), push (PWA).
- Two-way messaging between tenant ↔ manager, threaded per lease or request.
- Bulk announcements to a property/building (water shutdown, meetings).
- **Notice templates**: rent reminder, late notice, rent increase notice, entry notice, lease renewal, notice to vacate, eviction notice (jurisdiction-specific).
- Notification preferences per user; full communication log (useful in disputes).

### 4.12 Tenant Portal
- Dashboard: balance due, next due date, Pay Now, autopay status.
- Payment history & receipts.
- Lease & documents.
- Maintenance requests (create, track, chat).
- Messages & announcements.
- Profile, emergency contacts, vehicles, pets.
- Renewal offers & notice to vacate submission.
- Renter's insurance upload.

### 4.13 Owner Portal & Statements
- Owner sees only their properties: occupancy, rent collected, outstanding arrears, expenses, maintenance pending approval.
- **Monthly owner statement**: income − expenses − management fee = net distribution.
- Management fee rules (% of collected rent, flat fee, leasing fee for new tenants).
- Owner payouts: with Paystack **split payments**, each owner's share settles straight to their bank account automatically (see §7.1a); otherwise record manual payouts or send a **Paystack Transfer**.
- Owners abroad (diaspora landlords are common) need clear online statements in KES, with an optional USD/GBP reference amount.
- Download statements (PDF/CSV), year-end summary for tax.

### 4.14 Accounting & Expenses
- Record property expenses (repairs, utilities, taxes, insurance, service charges) with receipts.
- Chart of accounts (simplified) — income & expense categories.
- Per-property P&L.
- Export to accounting software (QuickBooks, Xero) — CSV in v1, API sync later.
- Bank accounts per owner/property (trust accounting may be legally required for managers holding others' money).

### 4.15 Reports & Dashboards
- **Main dashboard**: occupancy rate, vacant units, rent collected this month vs expected, arrears total, applications pending, maintenance open, leases expiring soon.
- Rent roll.
- Delinquency / aged receivables.
- Payments received (by date range, method).
- Vacancy report & days-on-market.
- Lease expiration report.
- Application funnel (views → applications → approved → leased) & lead source.
- Maintenance report (open, avg resolution time, cost per property).
- Owner statements; per-property P&L.
- Tenant ledger (statement of account).
- All exportable to CSV/PDF.

### 4.16 Move-out & Turnover
- Tenant submits notice to vacate (date, forwarding address).
- Auto-schedule move-out inspection; unit status → `notice_given`; listing can go live early ("available from …").
- Final account: outstanding balance, deposit deductions, refund or amount owed.
- Turnover checklist (cleaning, painting, repairs, key/lock change) → unit back to `vacant`.
- Former tenant record retained (with data-retention rules); collections tracking for unpaid balances.

### 4.17 Vendors
- Vendor directory: trade, contact, rates, insurance/licence documents & expiry.
- Assign work orders; vendor portal/link to update status, upload photos & invoices.
- Vendor payments & 1099/tax info where applicable.

### 4.18 Settings & Configuration
- Organization profile, logo, branding (portal & emails), currency, timezone, locale.
- Late fee rules, grace period, payment allocation order, reminder schedule.
- Application form builder & screening criteria.
- Lease & notice templates.
- Payment gateway connections.
- Staff users & roles; property assignments.
- Notification templates.

### 4.19 Water & Utility Billing (Kenya)
Water is usually supplied to the building by the county water company (e.g., Nairobi City Water & Sewerage Co.) or a borehole/bowser, and **re-billed per unit** from sub-meters.
- Meter register per unit (water sub-meter number, KPLC meter/token number, meter type: prepaid/postpaid).
- **Monthly meter reading** entry — caretaker reads meters on a phone (with a photo of the meter as proof) or bulk upload via CSV.
- Charge = (current − previous reading) × rate per unit (m³) + optional fixed standing charge; tiered rates supported.
- Shared-meter mode: split a bill by occupants or equally across units.
- Water charges are added to the tenant's monthly invoice automatically.
- Flags: unusually high consumption (possible leak), negative readings (data-entry error).
- Garbage and service charges as fixed recurring charges.

### 4.20 Rental Income Tax (KRA) Support
The app does not file taxes, but it should make compliance easy for landlords:
- **Monthly Rental Income (MRI) tax** for **resident individuals/companies earning residential rent** within the band set by KRA (currently about **KES 288,000 – 15,000,000 per year**) — charged at **7.5% of gross rent** (Finance Act 2023), filed and paid monthly on **iTax by the 20th of the following month**. → Report: *gross residential rent received per month per owner* + estimated MRI due + reminder before the 20th.
- Landlords outside that band (or with **commercial** rent) file under normal income tax → per-property P&L and annual summary.
- **Withholding tax on commercial rent**: tenants that are appointed withholding agents (companies, government) deduct WHT and pay it to KRA. → Allow recording a payment as "rent received + WHT certificate" so the tenant's balance clears fully and the owner can claim the credit.
- **VAT (16%)** applies to **commercial** rent when the landlord is VAT-registered; residential rent is exempt. → Per-lease VAT flag; invoices show VAT.
- **eTIMS**: VAT-registered/commercial landlords may need to issue invoices through KRA's eTIMS. → Plan an eTIMS integration (phase 3); store the eTIMS invoice number on each invoice.
- **Stamp duty** on lease agreements is charged on the annual rent (rate depends on lease length), and leases over 2 years generally need registration at the Lands Registry. → Reminder fields on the lease; no automation in v1.
- ⚠️ Rates and thresholds change with each Finance Act — keep them in settings, never hard-coded, and confirm with a tax advisor.

---

## 5. Data Model

### 5.1 Core entities (relational)

```
Organization ─┬─< User (staff)            ─< RoleAssignment
              ├─< Owner ─< PropertyOwnership >─ Property
              ├─< Property ─< Unit ─< Listing ─< Lead / Showing
              │                    └─< Application ─< Applicant (primary/co/guarantor)
              │                                     ├─< ApplicationDocument
              │                                     ├─< ScreeningReport
              │                                     └─< ApplicationNote
              ├─< Lease (Unit) ─< LeaseTenant >─ Tenant(Person)
              │      ├─< RecurringCharge
              │      ├─< Charge (ledger debit) ─< PaymentAllocation >─ Payment (ledger credit)
              │      ├─< Deposit ─< DepositDeduction
              │      ├─< LeaseDocument / Signature
              │      └─< Notice
              ├─< MaintenanceRequest ─< WorkOrder ─< WorkOrderCost  >─ Vendor
              ├─< Inspection ─< InspectionItem ─< Photo
              ├─< Expense
              ├─< OwnerStatement ─< OwnerDistribution
              ├─< MessageThread ─< Message
              ├─< Notification
              ├─< Document (polymorphic: attached to any entity)
              └─< AuditLog
```

### 5.2 Key tables (fields abbreviated)

| Table | Key fields |
|-------|-----------|
| `organizations` | id, name, slug, currency, timezone, settings (jsonb), plan, created_at |
| `users` | id, org_id, email, phone, name, role, password_hash/auth_provider_id, mfa_enabled, status |
| `owners` | id, org_id, user_id (nullable), name, email, phone, tax_id (encrypted), payout_details (encrypted) |
| `properties` | id, org_id, name, type, address_line1/2, city, region, postal_code, country, lat, lng, year_built, amenities (jsonb), manager_user_id, status |
| `property_ownerships` | property_id, owner_id, percentage |
| `units` | id, property_id, label, floor, bedrooms, bathrooms, size, market_rent, deposit_amount, furnished, status, amenities (jsonb) |
| `listings` | id, unit_id, title, description, rent, available_from, is_published, slug, photos, published_at |
| `leads` | id, listing_id, name, email, phone, source, message, status |
| `showings` | id, unit_id, lead_id, scheduled_at, agent_user_id, status |
| `applications` | id, org_id, unit_id, status, desired_move_in, lease_term_months, submitted_at, decided_at, decision, decision_reason, fee_amount, fee_paid, income_ratio, score |
| `applicants` | id, application_id, person_id, role (primary/co/guarantor), invite_token, completed_at |
| `persons` | id, org_id, first/last name, dob, email, phone, national_id (encrypted), ssn_last4, … (shared by applicants & tenants) |
| `applicant_details` | applicant_id, residence_history (jsonb), employment (jsonb), income, pets (jsonb), vehicles (jsonb), references (jsonb), background_answers (jsonb), consents (jsonb with timestamps & IP) |
| `screening_reports` | id, applicant_id, provider, status, result (jsonb), score, requested_at, completed_at |
| `leases` | id, unit_id, status, type, start_date, end_date, rent_amount, due_day, grace_days, late_fee_rule (jsonb), deposit_amount, signed_at, renewed_from_lease_id |
| `lease_tenants` | lease_id, person_id, is_primary, responsibility_share |
| `recurring_charges` | id, lease_id, type, amount, frequency, start_date, end_date |
| `charges` | id, lease_id, type (rent/deposit/late_fee/utility/damage/other), description, amount, due_date, period_start, period_end, status (open/partially_paid/paid/void) |
| `payments` | id, lease_id, payer_person_id, amount, method (card/mpesa/bank/cash/cheque), provider, provider_ref, status (pending/succeeded/failed/refunded/reversed), received_at, receipt_number |
| `payment_allocations` | payment_id, charge_id, amount |
| `deposits` | id, lease_id, amount_held, received_at, held_in_account, interest_accrued, refunded_amount, refunded_at |
| `maintenance_requests` | id, unit_id, lease_id, reported_by, category, priority, description, permission_to_enter, status |
| `work_orders` | id, request_id, vendor_id, assigned_user_id, scheduled_at, completed_at, cost_estimate, actual_cost, bill_to_tenant, owner_approval_status |
| `vendors` | id, org_id, name, trade, phone, email, rate, insurance_expiry |
| `inspections` | id, unit_id, lease_id, type (move_in/periodic/move_out), performed_at, performed_by, signed_by_tenant_at |
| `inspection_items` | id, inspection_id, room, item, condition, notes |
| `expenses` | id, property_id, unit_id, category, vendor_id, amount, date, receipt_document_id |
| `owner_statements` | id, owner_id, period, income, expenses, mgmt_fee, net, pdf_document_id |
| `documents` | id, org_id, attachable_type, attachable_id, type, file_key, file_name, mime, size, visibility, expires_at, uploaded_by |
| `message_threads` / `messages` | thread subject, participants; message body, sender, attachments, read_at |
| `notifications` | id, user_id/person_id, channel, template, payload, status, sent_at |
| `audit_logs` | id, org_id, actor_id, action, entity_type, entity_id, before (jsonb), after (jsonb), ip, created_at |

### 5.3 Data-model principles
- **Ledger is append-only**: never edit a past payment/charge — void and reverse with a new entry. Balance = Σ charges − Σ allocated payments.
- Store money as **integer minor units** (cents) + currency code; never floats.
- **Soft-delete** most records; hard-delete only for privacy-erasure requests.
- Every table carries `org_id` for tenancy isolation (enforce with Postgres Row-Level Security or a mandatory query scope).
- Timestamps in UTC; display in org timezone.

---

## 6. Status Workflows (state machines)

**Unit:** `vacant ⇄ occupied → notice_given → vacant` ; any → `under_maintenance` / `off_market`

**Application:**
`draft → submitted → under_review → screening → (approved | conditionally_approved | denied) → lease_sent → leased`
also: `withdrawn`, `expired` (draft untouched N days)

**Lease:**
`draft → pending_signature → active → (renewed | month_to_month | notice_given) → ended → closed (deposit settled)`
also: `terminated_early`, `evicted`

**Charge:** `open → partially_paid → paid` ; `void`

**Payment:** `pending → succeeded | failed` ; `succeeded → refunded | reversed (chargeback/NSF)`

**Maintenance:** `new → acknowledged → scheduled → in_progress → completed → closed` ; `on_hold`, `cancelled`

Each transition writes an `audit_log` entry and may trigger notifications.

---

## 7. Payments Deep-Dive

### 7.1 Chosen provider: Paystack (Kenya)
| Paystack feature | What we use it for |
|------------------|--------------------|
| **Transaction Initialize + Checkout / Popup (InlineJS)** | Tenant "Pay rent" button and per-lease payment links; channels `mobile_money` (M-Pesa) + `card` |
| **Charge API with `mobile_money` (provider `mpesa`)** | Server-triggered M-Pesa prompt to the tenant's phone (due-date "nudge" payments) without opening a checkout page |
| **Verify Transaction** | Double-check every payment server-side before marking it paid |
| **Webhooks** (`charge.success`, `refund.processed`, `transfer.success/failed/reversed`) | Source of truth for payment status |
| **Subaccounts + Split payments** | Route each payment to the right landlord's bank account, keeping our management/platform fee (§7.1a) |
| **Charge Authorization** | Card autopay for tenants who opt in |
| **Refunds API** | Booking-fee refunds, overpayment refunds |
| **Transfers** (to Kenyan bank accounts & M-Pesa) | Deposit refunds and manual owner payouts |
| **Customers** | One Paystack customer per tenant (email/phone) for history and saved authorisations |
| Test mode | Full sandbox with test keys and test M-Pesa/card flows |

Practical notes:
- Amounts are sent in **subunits**: KES 25,000 → `2500000`.
- Paystack requires an **email** per transaction — many tenants have none, so generate a placeholder like `tenant-<id>@pay.ourapp.co.ke` when missing (never show it to the tenant).
- Phone numbers for M-Pesa charges in the format Paystack expects (`+2547XXXXXXXX`) — validate before sending.
- Our **reference** format: `RENT-<leaseId>-<chargeId>-<random>` → unique per attempt, maps back to what is being paid.
- Fees: Paystack charges a percentage per transaction (lower for M-Pesa than cards; check the current Kenya pricing page). Decide whether fees are absorbed by the landlord or passed to the tenant (`bearer` setting on splits).
- **Account needed**: a registered Kenyan business (business registration, KRA PIN, director IDs, bank account) to go live on Paystack Kenya.
- Keep everything behind a `PaymentProvider` interface so Daraja (direct Paybill) or another provider can be added later.

### 7.1a Who receives the money (decision)
| Option | How it works | Pros | Cons |
|--------|--------------|------|------|
| **A. Paystack split payments (recommended)** | Each landlord/agency = a Paystack **subaccount** linked to their bank account. Each rent payment is split: landlord's share settles to them, our fee (flat or %) settles to us | Money never sits with us → avoids needing a CBK payment licence; automatic owner payouts; one integration | Settlement is to the landlord's **bank** on Paystack's settlement schedule (not instant to M-Pesa); landlord must provide bank details |
| **B. Landlord's own Paybill via Daraja** | Tenants pay the landlord's existing Paybill; we only read the transactions | Landlord keeps existing setup; tenants keep habits | Separate Safaricom onboarding per landlord; we can't charge our fee automatically |
| **C. All money to our Paystack account, we pay out** | We collect, then Transfer to landlords | Simplest code | We hold other people's money → needs **CBK** authorisation / trust accounts → avoid |

**Recommendation:** **A** as the default for everyone; **B** as an optional connector in phase 2 for landlords with an existing Paybill. Don't do **C**.

### 7.2 Flow (Paystack online payment)
```
Tenant taps "Pay KES 25,000"
   │
   ▼
Our server: create Payment(status=pending, reference=RENT-…)
   │  POST /transaction/initialize  {amount: 2500000, currency: "KES", email, reference,
   │                                 channels: ["mobile_money","card"], subaccount: <landlord>,
   │                                 metadata: {lease_id, charge_ids, unit_code}}
   ▼
Paystack checkout (or Charge API → M-Pesa prompt on phone) → tenant enters M-Pesa PIN
   │
   ▼
Paystack → POST /api/webhooks/paystack   (header x-paystack-signature)
   │  1. Verify HMAC-SHA512 of the raw body with our secret key — reject if mismatch
   │  2. Look up Payment by reference; if already succeeded → return 200 (idempotent)
   │  3. GET /transaction/verify/:reference — confirm status=success, amount & currency match
   │  4. Mark Payment succeeded, store Paystack id, channel, M-Pesa receipt no., fees
   │  5. Allocate to open charges (oldest first) in one DB transaction
   │  6. Queue: SMS/email receipt, update rent roll, notify manager
   ▼
Return 200 quickly (heavy work in background jobs)
```
- The browser redirect/callback page only **shows** status; it never marks a payment paid on its own.
- Pending payments older than e.g. 30 minutes are re-checked with Verify Transaction by a background job, then marked failed/abandoned.

### 7.3 Optional: landlord's own Paybill via Daraja (phase 2)
For landlords whose tenants already pay a Paybill directly (Option B above):
- Register **validation** and **confirmation** URLs with Daraja (C2B Register URL).
- Tenant pays Paybill with **account number = unit code** (e.g., `KIL-A101`).
- Validation callback (optional): reject unknown account numbers so money isn't lost.
- Confirmation callback gives: `TransID` (M-Pesa receipt, e.g., `SKL3XYZ123`), amount, `BillRefNumber` (account no.), `MSISDN` (payer phone, may be masked/hashed by Safaricom), payer name, time.
- **Matching rules**, in order:
  1. Exact `BillRefNumber` = unit code (case/space-insensitive, common typos normalised: `A101`, `a 101`, `KILA101`).
  2. Payer phone matches a tenant on file.
  3. Otherwise → **Unallocated payments** queue for a staff member to assign.
- `TransID` is unique → use it as the idempotency key (Safaricom may retry callbacks).
- Daily job pulls any missed transactions (transaction status / statement import) so callback outages don't lose payments.
- SMS receipt to the tenant: *"Received KES 25,000 for KIL-A101, ref SKL3XYZ123. Balance KES 0. Asante!"*

### 7.4 Rules & safeguards
- Idempotency keys on all payment calls & webhook handling.
- Never store raw card data — Paystack checkout handles cards (keeps us in the lightest PCI scope). Store only Paystack authorization codes.
- Paystack **secret key** lives only in server environment variables (`PAYSTACK_SECRET_KEY`); the public key is the only key sent to the browser. Separate test/live keys per environment.
- Webhooks: verify `x-paystack-signature` on the **raw** request body; optionally also allow-list Paystack's published webhook IPs.
- Always verify amount **and** currency on success — never trust amounts from the browser.
- If using Daraja (optional): store each landlord's consumer key/secret and passkey **encrypted**; whitelist Safaricom callback IPs and use a secret path token (Daraja callbacks are not signed).
- Who pays transaction fees (M-Pesa Paybill charges the payer or the business depending on tariff) — show it clearly to tenants.
- Holding funds for others requires **CBK** authorisation and/or trust accounts — split payments (§7.1a Option A) avoid this.
- Data model additions: `landlord_payment_accounts` (paystack_subaccount_code, bank name, account number masked, fee %, status), `payments.provider_fee`, `payments.channel`, `payments.provider_receipt` (M-Pesa receipt), `webhook_events` (raw payload, signature valid, processed_at) for debugging and replay.

---

## 8. Security, Privacy & Compliance

### 8.1 Security
- Authentication: email+password with strong hashing (argon2/bcrypt) or managed auth (Clerk/Auth0/Supabase Auth); magic links for applicants; **MFA** for staff & owners.
- Authorization: RBAC + resource scoping enforced server-side on every request.
- Encryption: TLS everywhere; encryption at rest; **field-level encryption** for national ID/SSN, bank details, DOB.
- Files: private object storage, short-lived signed URLs, virus scanning, size/type limits.
- Rate limiting & bot protection on public application/listing forms.
- Audit log of every create/update/delete and every view of sensitive data.
- Secrets in a managed secret store / environment variables — never in code.
- Backups: daily automated DB backups, point-in-time recovery, tested restores.
- Dependency scanning, OWASP Top 10 review, penetration test before launch.

### 8.2 Privacy — Kenya Data Protection Act, 2019 (+ 2021 Regulations)
- **Register with the ODPC** (Office of the Data Protection Commissioner) as a **data controller and processor** — mandatory for businesses processing this kind of data. Each landlord/agency using the platform is a controller; we are their processor (sign a Data Processing Agreement with each).
- **Consent / lawful basis** captured at application time (timestamp, IP, policy version), with a plain-language notice in English and Kiswahili explaining what is collected and why.
- **Data minimisation**: ID number, phone, and statements are needed; avoid collecting ethnicity/tribe, religion, health data (these are *sensitive personal data* under the Act and need extra justification).
- **Data Protection Impact Assessment (DPIA)** — required for high-risk processing such as storing large volumes of ID documents and financial statements; do it before launch.
- **Data-subject rights**: access, correction, deletion, objection — build an export/delete request flow.
- **Cross-border transfer**: if hosting outside Kenya (e.g., EU/US cloud regions), document appropriate safeguards per the Act and Regulations; consider a region close to Kenya (e.g., South Africa / EU) and confirm requirements with counsel.
- **Breach notification**: notify the ODPC within **72 hours** of becoming aware of a breach; notify affected people where there is a real risk of harm.
- **Retention**: delete declined applications after e.g. 6 months; keep tenancy & payment records ~7 years for KRA/tax purposes.

### 8.3 Kenyan tenancy & business law (relevant points)
| Law | Why it matters to us |
|-----|----------------------|
| **Land Act 2012 & Land Registration Act 2012** | Leases over 2 years generally must be in writing and registered; short tenancies can be periodic. |
| **Landlord and Tenant (Shops, Hotels and Catering Establishments) Act, Cap 301** | "Controlled tenancies" (many commercial tenancies of ≤5 years): rent increases or termination need a prescribed notice (usually 2 months) and disputes go to the **Business Premises Rent Tribunal**. → Commercial lease workflow must support these notices. |
| **Rent Restriction Act, Cap 296** | Covers very low-rent residential premises (old threshold) — largely irrelevant today, but disputes go to the **Rent Restriction Tribunal**. |
| **Distress for Rent Act, Cap 293** | Seizing tenant goods for arrears must be done through a **licensed auctioneer** with proper process. Locking tenants out, removing doors/roofs or cutting water/power to force payment is **illegal self-help**. → The app must never offer "auto lock-out"; arrears escalate to notices and legal process only. |
| **Estate Agents Act, Cap 533** | Agencies managing property for others must be registered with the **Estate Agents Registration Board (EARB)**. → Capture the agency's EARB registration on org profile. |
| **Business Laws (Amendment) Act 2020 + Kenya Information & Communications Act** | Recognise electronic signatures and e-documents (with some exceptions for land instruments requiring advanced e-signatures). → Simple e-signature fine for tenancy agreements; registrable long leases still need the formal process. |
| **Consumer Protection Act 2012** | Clear, fair terms and fees; no hidden charges. |
| **Constitution Art. 27 (non-discrimination)** | Don't screen on tribe, religion, gender, marital status, disability etc. → Don't collect these fields; log decision reasons. |
| **Proposed Landlord and Tenant Bill** | Has been debated for years to replace Caps 296/301 (would introduce deposit rules, rent tribunals etc.). → Keep rules configurable so we can adapt if it passes. |

- Accessibility: WCAG 2.2 AA for the public application & tenant portal; support Kiswahili.

---

## 9. Recommended Tech Stack

| Layer | Recommendation | Why |
|-------|----------------|-----|
| Frontend + backend | **Next.js (App Router) + TypeScript** | One codebase for public listings (SEO), portals and API routes/server actions |
| UI | Tailwind CSS + **shadcn/ui**, React Hook Form + **Zod** validation | Fast, accessible, multi-step forms with shared schemas |
| Database | **PostgreSQL** (e.g., Neon or Supabase via Vercel Marketplace) | Relational data, transactions for ledger, JSONB for flexible form sections, RLS |
| ORM | **Prisma** (or Drizzle) | Type-safe schema & migrations |
| Auth | Clerk / Auth.js / Supabase Auth | Roles, MFA, magic links |
| File storage | Vercel Blob (private) / S3 | Application documents, photos, PDFs |
| Payments | **Paystack (Kenya)** — M-Pesa + cards, split payments to landlords, refunds, transfers. Optional: Safaricom Daraja for landlords' existing Paybills | One integration covers how Kenyans pay; splits avoid holding funds |
| Email | Resend / Postmark | Transactional email (secondary channel) |
| SMS | **Africa's Talking** (or Onfon/Advanta) with a registered **alphanumeric sender ID** (e.g., `KILIHOMES`) | Primary notification channel; sender IDs need approval from the networks |
| WhatsApp | WhatsApp Business Platform via Africa's Talking / Twilio / 360dialog | Receipts & reminders (template messages need Meta approval) |
| ID verification | Smile ID or another IPRS-connected KYC provider | Verify National ID ↔ name |
| Hosting region | Vercel + DB in the nearest region to Kenya (e.g., Johannesburg / Frankfurt) | Latency + Data Protection Act transfer rules |
| E-signature | Built-in simple signing v1; DocuSign / Dropbox Sign / BoldSign later | Legally-binding leases |
| PDF generation | React-PDF or Puppeteer/Playwright | Leases, receipts, statements |
| Background jobs | Vercel Cron + Queues / Inngest / Trigger.dev | Rent posting, late fees, reminders |
| Search | Postgres full-text (v1); Algolia/Meilisearch later | Listing & tenant search |
| Monitoring | Sentry + Vercel Observability | Errors & performance |
| Hosting | Vercel | Simple deploys, previews |
| Mobile | Responsive, lightweight PWA first (works on low-end Android & slow data); Expo (React Native) app in phase 3 | Tenants mostly on phones |
| i18n | next-intl with `en-KE` and `sw-KE` | English + Kiswahili |
| USSD (phase 3) | Africa's Talking USSD (e.g., `*384*123#`) | Check balance / get Paybill details on feature phones |

---

## 10. Screens / Pages Inventory

**Public**
- Organization's available-units page · Unit listing detail · Showing booking · Application wizard (multi-step) · Applicant status page · Co-applicant/guarantor invite page · Login / sign-up / magic link

**Manager / Admin app**
- Dashboard
- Properties list · Property detail (units, owners, documents, expenses, P&L) · Add/edit property & units · CSV import
- Listings management
- Leads & showings calendar
- Applications inbox · Application detail (all sections, documents, screening, notes, decision) · Compare applicants
- Tenants directory · Tenant profile (leases, ledger, documents, messages)
- Leases list · Lease detail · Lease builder / templates · Renewals queue
- Rent roll / payments board · Record manual payment · Unallocated payments queue · Charges & credits · Late fee runs
- Deposits
- Maintenance board (kanban) · Work order detail · Vendors
- Inspections
- Messages / announcements
- Documents
- Reports
- Owner management & statements
- Settings (org, users & roles, payment gateways, templates, rules)

**Tenant portal**
- Dashboard · Pay rent / autopay · Payment history & receipts · Lease & documents · Maintenance requests · Messages · Profile · Renewal / notice to vacate

**Owner portal**
- Portfolio overview · Property financials · Statements · Maintenance approvals · Documents

**Vendor portal**
- Assigned work orders · Update status / upload photos & invoice

---

## 11. API Surface (outline)

```
/api/properties                 GET, POST
/api/properties/:id             GET, PATCH, DELETE
/api/properties/:id/units       GET, POST
/api/units/:id                  GET, PATCH
/api/listings                   GET (public), POST
/api/listings/:slug             GET (public)
/api/leads, /api/showings       GET, POST, PATCH

/api/applications               GET (staff), POST (start draft)
/api/applications/:id           GET, PATCH (save step)
/api/applications/:id/submit    POST
/api/applications/:id/documents POST (signed upload URL), GET
/api/applications/:id/invite    POST (co-applicant / guarantor)
/api/applications/:id/screening POST (request), GET
/api/applications/:id/decision  POST (approve / conditional / deny)

/api/leases                     GET, POST
/api/leases/:id                 GET, PATCH
/api/leases/:id/sign            POST
/api/leases/:id/renew           POST
/api/leases/:id/ledger          GET
/api/leases/:id/charges         POST
/api/payments                   GET, POST (manual)
/api/payments/intent            POST (online pay)
/api/payments/:id/refund        POST
/api/payments/:id/status             GET (poll from the payment page)
/api/payment-links/:unitCode         GET (public: opens Paystack checkout for that lease's balance)
/api/landlords/:id/payout-account    POST (create Paystack subaccount), GET
/api/webhooks/paystack               POST (charge.success, refund.*, transfer.*)
/api/webhooks/mpesa/c2b/validate     POST (optional Daraja connector)
/api/webhooks/mpesa/c2b/confirm      POST (optional Daraja connector)
/api/payments/unallocated            GET, POST (assign to lease)
/api/meter-readings                  GET, POST (bulk)
/api/reports/mri?month=YYYY-MM       GET (KRA rental income summary)
/api/rent-roll?month=YYYY-MM    GET

/api/maintenance                GET, POST
/api/maintenance/:id            GET, PATCH
/api/work-orders/:id            GET, PATCH
/api/inspections                GET, POST
/api/documents                  GET, POST
/api/messages                   GET, POST
/api/reports/:type              GET (csv/pdf)
/api/owners/:id/statements      GET, POST (generate)
```

All endpoints: authenticated (except public listing/apply), org-scoped, Zod-validated, audit-logged.

---

## 12. Background Jobs & Automations

| Job | Schedule | Action |
|-----|----------|--------|
| Post recurring charges | Daily 00:05 (org TZ) | Create rent & recurring charges due today (or X days ahead as invoices) |
| Rent reminders | Daily | Send reminders N days before due, on due date |
| Late fee assessment | Daily | After grace period, post late fee per rules (respect caps) |
| Overdue notices | Daily | Escalating notices to delinquent tenants; alert manager |
| Autopay execution | Daily | Charge saved methods for due balances |
| Lease expiry alerts | Daily | 90/60/30-day alerts → renewal workflow |
| Document expiry | Daily | Insurance, vendor licences, compliance certificates |
| Draft application cleanup | Weekly | Remind/expire abandoned drafts |
| Data retention purge | Monthly | Delete/anonymise data past retention period |
| Owner statements | Monthly (1st) | Generate & email statements |
| Preventive maintenance | Per schedule | Create work orders |
| Payment reconciliation | Every 15 min | Re-verify `pending` Paystack payments; daily compare our payments with Paystack's transaction list and settlements to catch missed webhooks |
| Meter reading reminder | Monthly (e.g., 25th) | Ask caretakers to submit water readings; post water charges once approved |
| MRI tax reminder | Monthly (15th) | Remind owners of gross rent received last month and the 20th filing deadline |

Jobs must be **idempotent** (safe to re-run) and logged.

---

## 13. Phased Roadmap

### Phase 0 — Foundations (1–2 weeks)
- Repo, Next.js + TypeScript, DB + ORM, auth, roles, org multi-tenancy, CI, deploy pipeline, design system, audit log.

### Phase 1 — MVP (6–8 weeks) ✅ covers the user's core ask
- Properties & units CRUD, portfolio list with occupancy
- Public listing page + "Apply now"
- Multi-step application with drafts, co-applicants, document upload, consents
- Applications inbox, review, notes, manual screening checklist, approve/deny + notifications
- Basic tenancy agreement (Kenyan template, upload signed PDF or simple e-sign)
- Charges ledger, recurring rent + garbage/service charges, manual payment recording, receipts
- **Paystack**: "Pay rent" (M-Pesa + card), per-lease payment links, webhook + verify, automatic allocation & receipts
- Landlord onboarding → Paystack subaccount (split payments, platform fee)
- **Rent roll** (paid / partial / overdue) + arrears report
- **SMS** receipts & rent reminders (Africa's Talking)
- Tenant portal: balance, history, documents

### Phase 2 — Payments & Operations (6–8 weeks)
- Due-date M-Pesa prompts (Paystack Charge API), card autopay, refunds & deposit refunds via Paystack Transfers
- Optional Daraja connector for landlords' existing Paybills; bank statement CSV import
- Water meter readings & billing; caretaker mobile view
- Automated escalating reminders (SMS + WhatsApp), late fees, Kiswahili templates
- MRI rental-income report for owners
- Maintenance requests & work orders, vendors
- Lease templates + e-signature, renewals
- Deposits, move-in/move-out inspections, move-out settlement
- Messaging & announcements
- Dashboard & core reports

### Phase 3 — Growth (ongoing)
- Owner portal & statements, management fees, payouts
- IPRS ID verification, M-Pesa statement analysis, optional CRB checks
- Expenses & accounting exports (QuickBooks/Xero/Zoho Books), KRA eTIMS invoicing
- Listing syndication (BuyRentKenya, Property24 Kenya, Jiji), showing scheduler
- Mobile app (Expo), USSD for feature phones
- Advanced analytics, custom form builder, multi-language
- AI helpers (e.g., summarise application, flag missing docs, draft notices)

---

## 14. Testing Strategy
- **Unit tests**: ledger math (proration, allocation, late fees, partial/over-payments), permission checks, validation schemas.
- **Integration tests**: API routes with a test DB; webhook handling with recorded provider payloads; idempotency.
- **E2E tests** (Playwright): applicant completes application; manager approves → lease → payment → rent roll shows paid; tenant submits maintenance.
- **Payment sandbox testing**: Paystack test mode (test keys, test M-Pesa & card flows), replaying recorded webhook payloads; tests for bad signatures, duplicate webhooks, amount/currency mismatch, abandoned payments, partial and over-payments, split amounts. Daraja sandbox only if the Paybill connector is built.
- **Security tests**: cross-organization data access attempts, role escalation, file access via guessed URLs.
- **Accessibility audit** of public & tenant flows.
- Seed data script with realistic demo portfolio.

---

## 15. Open Questions / Decisions Needed

1. ~~Market / country~~ → **Decided: Kenya (KES, M-Pesa, English + Kiswahili).**
1a. Starting city/region (Nairobi only, or also Mombasa, Kisumu, Nakuru, Eldoret…)? Affects water-company rates and listing focus.
1b. ~~Payment provider~~ → **Decided: Paystack.** Confirm the recommended split-payment setup (§7.1a Option A) and our fee (flat or % of rent)?
1c. Who pays Paystack fees — landlord (deducted from their share) or tenant (added as a convenience fee)?
2. **Who are our customers?** Single landlord (us managing our own properties) vs. a SaaS for many property managers (multi-organization)?
3. Will we **collect money on behalf of owners** (requires trust account / payment facilitator) or will tenants pay owners directly and we only record it?
4. Do we charge an **application fee**? Amount?
5. Do we need **credit/background screening** at launch or manual verification only?
6. **E-signature**: build simple in-house signing or integrate a provider?
7. Which notifications channels at launch: email only, or SMS/WhatsApp too?
8. Commercial vs residential properties — both? (Commercial leases add CAM charges, escalations, VAT.)
9. Utility billing (water/electricity sub-meters) needed?
10. ~~Language(s)~~ → **English + Kiswahili.**
10b. Do we register with the ODPC ourselves now (yes, required as a processor) and who is our Data Protection Officer?
11. Branding: white-label portals per organization?
12. Expected scale (properties/units/tenants) for the first year?

---

### Appendix A — Minimum application fields (quick checklist)
- [ ] Unit, move-in date, lease term
- [ ] Legal name, DOB, National ID / Alien ID / passport number, M-Pesa phone, email (optional)
- [ ] KRA PIN (commercial / company tenants; optional for residential)
- [ ] Current location (county, estate, landmark) + previous landlord reference
- [ ] Employer / business, income, pay slips or M-Pesa/bank statements
- [ ] Occupants, pets, vehicles
- [ ] Next of kin / emergency contact, references
- [ ] Documents: ID (front/back), passport photo, statements, employment letter
- [ ] Guarantor (if required)
- [ ] Consents (Data Protection Act notice + screening) with timestamp & IP
- [ ] Booking fee / deposit via Paystack (M-Pesa or card), if applicable
- [ ] E-signature & submit

### Appendix B — Glossary
- **Rent roll** – list of all units with tenant, rent, balance and payment status for a period.
- **Ledger** – chronological record of charges and payments for a lease.
- **Arrears / delinquency** – unpaid rent past due.
- **Proration** – partial rent for part of a month.
- **Paybill / Till** – M-Pesa business numbers for receiving payments (Paybill takes an account number; Till doesn't).
- **STK Push** – payment prompt sent to the customer's phone; they confirm with their M-Pesa PIN.
- **C2B / B2C** – Customer-to-Business (tenant pays) / Business-to-Customer (refunds, payouts) M-Pesa APIs.
- **MRI** – Monthly Rental Income tax paid to KRA by qualifying residential landlords.
- **ODPC** – Office of the Data Protection Commissioner.
- **IPRS** – Government's Integrated Population Registration System used for ID verification.
- **CRB** – Credit Reference Bureau (Metropol, TransUnion Kenya, Creditinfo).
- **Caretaker** – on-site property staff member.
- **Turnover** – getting a unit ready for the next tenant after move-out.
- **CAM** – Common Area Maintenance charges (commercial leases).
