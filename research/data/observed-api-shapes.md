# Observed Competitor API Shapes

Compiled from the public JavaScript bundles and HTML of competitor web apps, 2026-11-21. No endpoints were hit without authentication; the shape below is what the client code *refers to*. Treat this as a reverse-engineered **surface area map**, not a spec we are entitled to use.

Use as: (1) sanity check for Carols's own REST surface, (2) a reminder of what buyers already expect to be there.

---

## 1. TenantPlus — `https://admin.tenantplus.co.ke` (API backend)

Front end: React 18 CRA (`main.248e4fb0.js`, ~1.6 MB) on Vercel, Axios HTTP, Firebase (Auth + probably Storage), Google OAuth sign-in, Sentry monitoring, Google Maps.

Backend host: `admin.tenantplus.co.ke` (subdomain for API; standard split).

### Auth
```
POST   /auth/login
POST   /auth/register
POST   /auth/google              ← Google OAuth code → session
POST   /auth/logout
POST   /auth/refresh             ← refresh token rotation
GET    /auth/me                  ← current user
POST   /auth/invite              ← email/SMS invite staff
GET    /auth/users
GET    /auth/users/{id}
GET    /auth/roles
GET    /auth/roles/{id}
GET    /auth/invitation/{token}
POST   /auth/accept-invitation
```

Takeaway: team-based RBAC with invitation tokens — identical to what we designed.

### Organization (SaaS multi-tenant root)
```
GET    /organization
POST   /organization/complete-onboarding
GET    /organization/property-owners
GET    /organization/property-owners/{id}
GET    /organization/bank-codes          ← list of KE banks for payouts
GET    /organization/bank-accounts
GET    /organization/bank-accounts/{id}
```

Takeaway:
- `complete-onboarding` is an explicit endpoint — they model onboarding as a discrete state transition, not just "whatever the user has filled in". We should do the same.
- `bank-codes` + `bank-accounts` endpoints = owner payout model (we'll pair with Paystack subaccounts).

### Core entities
```
GET    /properties
GET    /properties/{id}
GET    /units
GET    /units/{id}
POST   /units/synchronize            ← bulk sync/reconcile (interesting)
GET    /leases
GET    /leases/{id}
GET    /tenants
GET    /tenants/{id}
POST   /tenants/bulk/delete          ← bulk ops exposed in the API, not just the UI
GET    /tenants/portal/{token?}      ← tenant-facing portal uses same backend
GET    /payments
GET    /payments/{id}
GET    /maintenance-requests
GET    /notifications
```

Takeaway: single-API-two-clients pattern — tenant portal and manager console use the same backend, distinguished by an auth scope. We should do the same (don't build two APIs).

### Reports
```
GET    /reports/available-periods       ← "which months have data"
GET    /reports/consolidated            ← P&L / rent roll bundle
```

Takeaway: they separate *"what periods can I report on?"* from *"here is the report"*, so the UI can render a date-picker that only lets the user pick months with data. Nice detail.

### What's **not** here (notable absences)
- No `/paystack/*` endpoints visible in the client bundle.
- No `/mpesa/*` endpoints visible, despite the keyword appearing in copy.
- No `/water-meters` or `/meter-readings` yet, though entity names "meter" and "reading" appear in the code.
- No `/kra/*` or `/etims/*` endpoints.

Working theory: either payments integration is behind a feature flag not loaded by default, or they rely on manual payment recording (tracking M-Pesa money that already arrived, not initiating payments).

---

## 2. Marima Manager — `https://manager.marima.co.ke`

Stack: **Laravel + jQuery + Bootstrap 5** — classic server-rendered monolith. Form-post to classic routes, no SPA, no OpenAPI, no public API.

### Visible routes (from form actions & `data-route` attrs)
```
POST   /login/store                  ← login
POST   /signup                       ← user registration (name, email, phone, region_id, password)
POST   /otp-submit                   ← 6-digit OTP verification
GET    /otp-resend                   ← resend OTP
```

### Signup fields
| Field       | Type         | Notes                                    |
|-------------|--------------|------------------------------------------|
| `name`      | text         | full name                                |
| `email`     | email        |                                          |
| `phone`     | text         | Kenyan format expected                   |
| `region_id` | select       | **47 Kenyan counties** (see §3)          |
| `password`  | password     | min length not shown                     |
| `_token`    | hidden CSRF  | Laravel standard                         |

### Takeaway
- No modern SPA. The whole product is a Laravel app with jQuery-on-top; they move fast but ship an average mobile UX.
- They hard-bind every landlord/agency to **one Kenyan county** at signup — the opposite of a multi-region portfolio model. That constrains their serve but also feels **local**.
- OTP flow via SMS is table-stakes in Kenya — we should ship phone-OTP from day one.

---

## 3. Canonical Kenyan Counties seed

See [`kenyan-counties.json`](./kenyan-counties.json). 47 counties with the official Government-of-Kenya **code** (`001`–`047` — Mombasa is 001, Nairobi is 047), the canonical **name**, and the **capital/HQ town**.

Both Marima and TenantPlus use effectively the same list — the 2010 Constitution's county roster. This is the canonical seed for our `counties` table.

Kenya's **sub-counties** are not in this file (they change more often — ~290 total); pull from the IEBC / Independent Electoral Commission list if we need the next level.

Marima's county picker is **alphabetical by county name** (Baringo → West Pokot). Our UI should match that ordering because users will have learned it from them and from KRA iTax.
