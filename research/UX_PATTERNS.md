# UX patterns for Carols

Status: v1, 2026-11-21. Pairs with `TENANT_MANAGEMENT_PLAN.md` and `COMPETITOR_RESEARCH.md`.

This is the short list of interface patterns we build to. Each one is either widely agreed in usability research or already the market convention for property tools. Where the evidence is weak, it says so.

## 1. Navigation

| Pattern | Rule for Carols | Evidence |
|---|---|---|
| Visible primary nav | Desktop: a fixed left sidebar. Phone: a bottom tab bar with 4 or 5 items, plus "More" for the rest. Never put primary destinations behind a hamburger only. | NN/g found hidden navigation is less discoverable than visible or partly visible navigation ([hamburger menus](https://www.nngroup.com/articles/hamburger-menus/), [mobile navigation patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/)). Tab bars suit up to five top-level items ([Smashing](https://smashingmagazine.com/2019/08/bottom-navigation-pattern-mobile-web-pages)). |
| Market-standard IA | Manager console: Dashboard, Properties, Tenants, Payments, Maintenance, Reports, Settings. | Every product in `COMPETITOR_RESEARCH.md` section 4.1 uses this. Novelty in nav costs more than it earns. |
| Phone tabs | Home, Payments, Tenants, Maintenance, More. These are the daily jobs. Reports and Settings live in More. | Same as above: keep the most frequent tasks one tap away. |
| Where am I | Page title on every screen, active state on the nav item, breadcrumb on detail pages deeper than one level. | Standard wayfinding. |

## 2. Dashboards and lists

| Pattern | Rule for Carols | Evidence |
|---|---|---|
| Answer the main question first | The landlord dashboard opens on this month's rent: collected vs expected, who owes, how much. Occupancy, maintenance and applications come after. | Users scan the top, then down the left ([NN/g F-pattern](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)). Our research says payment-first (`COMPETITOR_RESEARCH.md` 7.2). |
| Tables for comparing | Rent roll, tenants and payments are tables on desktop. Columns right-align numbers. | NN/g: tables are the compact way to compare multivariate data; cards make comparison slower ([data tables](https://nngroup.com/articles/data-tables)). |
| Rows become stacked items on phones | Under 768px each row becomes a list item: unit and tenant on the left, balance and status on the right. No horizontal scroll tables. | Phones cannot show 8 columns. A two-line list keeps the key comparison (who owes what). |
| Status is text plus colour | Every status badge has a word ("Paid", "Partial", "Overdue 20 days"). Colour only reinforces it. | Red/green alone is misread by colour-blind users ([The New Stack](https://thenewstack.io/5-dashboard-design-best-practices/)); WCAG 1.4.1. |
| Sort the problem to the top | Rent roll defaults to "most overdue first". | Reduces scanning; the task is "who do I chase". |
| Filters as chips | Status filters (All, Unpaid, Partial, Paid, Vacant) as a toggle group above the list, with counts. | Visible filters beat hidden filter panels for a small fixed set. |
| Bulk actions | Multi-select on lists likely to pass 10 rows, with a sticky action bar ("Send reminder to 4 tenants"). | `CAROLS_KB.md` 6.5. |

## 3. Forms

| Pattern | Rule for Carols | Evidence |
|---|---|---|
| One column | All forms are a single column, on every screen size. | Baymard found multi-column forms cause errors ([form design](https://baymard.com/learn/form-design)). |
| Short steps for long forms | The rental application is a wizard with a few fields per step, a step counter ("Step 3 of 8") and a saved draft at every step. | Multi-step forms fit each step on a phone screen ([CXL](https://conversionxl.com/blog/mobile-forms/)). Field counts per step are vendor advice, so we test it. |
| Fewer fields | Ask only what the decision needs. Email is optional. | Baymard: most forms could show 20 to 60% fewer fields. |
| Labels above inputs | Visible label above every field, hint text below, error text below in words. No placeholder-only labels. | Placeholders vanish while typing and fail on low vision. |
| Right keyboard | `inputmode="tel"` for phones, `inputmode="numeric"` for amounts and ID numbers, `autocomplete` set. | Cuts typing on Android keyboards ([Smashing](https://www.smashingmagazine.com/2018/08/ux-html5-mobile-form-part-1/)). |
| Forgiving input | Accept `0712 345 678`, `+254712345678`, `712345678` and normalise. Accept `25000` or `25,000`. | `CAROLS_KB.md` 1.2. |
| Touch targets | At least 44 by 44px for anything tappable on phones. | Apple HIG, WCAG 2.5.8. |

## 4. Kenya, low-end phones and slow data

| Pattern | Rule for Carols | Evidence |
|---|---|---|
| Light pages | Server-render, little client JS, no web fonts beyond one family, no images on app screens except where they carry information. Budget under 350KB initial JS. | Many users buy small prepaid bundles; 3G coverage is uneven ([Google, emerging markets framework](https://research.google.com/pubs/archive/45940.pdf)). |
| Expect failure | Every payment and save shows a pending state and a clear retry. A dropped connection never loses form input. | Intermittent connections are common ([Google Design](https://design.google/library/connectivity-culture-and-credit)). |
| Literal words over clever icons | Icons always carry a text label in nav and buttons. | Users in these markets read icons literally ([CGAP mobile money UI principles](https://fr.slideshare.net/CGAP/smartphones-mobile-money-principles-for-uiux-design-10)). |
| Use M-Pesa words | Paybill, account number, confirmation code, M-Pesa prompt. Show Paybill and account number large enough to copy, with a copy button. | Tenants already know this vocabulary. |
| Familiar Android conventions | Bottom sheets for actions on phones, native date and select pickers where they work. | CGAP: lean on familiar Android patterns. |
| SMS is the receipt | Every in-app confirmation says what SMS the person will get. | `TENANT_MANAGEMENT_PLAN.md` 1. |

## 5. Tenant portal

| Pattern | Rule for Carols | Evidence |
|---|---|---|
| Four things on home | Balance with "Pay rent", how to pay by Paybill, open maintenance request, latest notice. Nothing else. | Best tenant portals open on one screen ([COMPETITOR_RESEARCH.md](./COMPETITOR_RESEARCH.md) 4.5). |
| One primary action per screen | "Pay KES 25,000" is the only filled button on tenant home. | Reduces choice on a small screen. |

## 6. Feedback and states

- Every list has an empty state that says what to do next ("Add your first property").
- Loading uses skeletons shaped like the content, not spinners over the whole page.
- Destructive actions use a confirm dialog naming the thing ("Delete unit A-102?"). Money actions confirm the amount and recipient.
- Toasts confirm with the same verb as the button ("Record payment" gives "Payment recorded").
- Motion only for state change: sheets opening, a row updating after payment.

## 7. Accessibility floor

WCAG 2.2 AA: 4.5:1 text contrast (our palette is checked in `app/palette`), visible focus rings, full keyboard use, `prefers-reduced-motion` respected, form errors linked with `aria-describedby`, every page has one `h1`.

## 8. Open questions to test with real users

1. Bottom tabs vs sidebar sheet for caretakers on very small phones (5 inch).
2. How many fields per application step before people drop off.
3. Whether landlords want the rent roll or a summary card first on phone.
