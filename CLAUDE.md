@AGENTS.md

# House rules

These rules apply to every change in this project: code, UI, copy, comments, commit messages and docs. If a rule here conflicts with a skill or a habit, this file wins.

## 1. Skills to use

Use these project skills whenever the work touches their area. They are not optional.

| When you are... | Use |
|---|---|
| Building or reshaping any UI | `frontend-design`, then `shadcn` for components |
| Writing React or Next.js code | `vercel-react-best-practices` |
| Designing a component's API or refactoring components | `vercel-composition-patterns` |
| Finishing any UI work | `web-design-guidelines` and `accessibility` to review it |
| Working with the database | `prisma-client-api`, `prisma-cli` |

## 2. Component based architecture

Everything visible is built from reusable components. Pages put components together; they do not hold one-off markup.

### Folder layout

```
app/                      Routes only. Thin pages that fetch data and compose components.
components/ui/            shadcn primitives (Button, Card, Dialog...). Add with the shadcn CLI.
components/shared/        Our own components reused across features (PageHeader, EmptyState, StatCard, MoneyAmount, StatusBadge...).
components/<feature>/     Components for one feature: properties/, tenants/, applications/, payments/, leases/, maintenance/...
components/layout/        App shell pieces: sidebar, top bar, page container, footer.
hooks/                    Reusable client hooks (use-*.ts).
lib/                      Utilities, formatters, constants, server helpers.
lib/validations/          Zod schemas, shared by forms and server actions.
```

### Rules

1. **Reuse before you build.** Search `components/` before creating anything. If something close exists, extend it with a prop or a variant instead of copying it.
2. **Rule of two.** The moment the same markup appears in two places, extract it into a component.
3. **One component per file.** File names in kebab-case (`stat-card.tsx`), components in PascalCase (`StatCard`), named exports only.
4. **Composition over configuration.** Prefer children and compound components (`<Card><CardHeader/>...</Card>`) over a growing list of boolean props. More than three boolean props on a component means it should be split or composed.
5. **Variants with `cva`.** Visual options (size, tone, state) go through `class-variance-authority` variants, not ad hoc class strings at call sites.
6. **Every component accepts `className`** and merges it with `cn()` from `@/lib/utils`.
7. **Typed props.** Export the props type (`export type StatCardProps`). No `any`.
8. **Server components by default.** Add `"use client"` only to the smallest leaf that needs state, effects or browser APIs. Do not mark whole pages as client components.
9. **Presentational vs data.** Components in `components/` receive data through props. Data fetching and mutations live in pages, server actions or `lib/`.
10. **Design tokens only.** Colours, radius and fonts come from the CSS variables in `app/globals.css` (`bg-primary`, `text-muted-foreground`, `rounded-lg`). No hex codes or arbitrary values like `text-[#3b82f6]` or `p-[13px]` in components.
11. **shadcn primitives stay generic.** Do not put business logic in `components/ui/`. Wrap a primitive in `components/shared/` or a feature folder instead.
12. **Shared domain display.** Money, dates, phone numbers and statuses each have one component or formatter used everywhere (for example `MoneyAmount` for KES, `StatusBadge` for application and payment states). Never format these inline.

## 3. No AI slop: visual design

The app must look designed by a person for Kenyan landlords and tenants, not generated from a template.

- **No wide letter spacing.** Never use `tracking-wide`, `tracking-wider`, `tracking-widest` or custom positive letter spacing. Default tracking for everything; `tracking-tight` is allowed only on large headings.
- **No uppercase eyebrow labels** (small all-caps text above a heading). Use sentence case.
- **No gradient text** (`bg-clip-text text-transparent`) and no purple, indigo or violet to pink gradients.
- **No glow, glassmorphism or blurred floating blobs** as decoration.
- **No emoji as icons.** Use `lucide-react` icons, and only where they help someone scan or act.
- **No sparkle or magic-wand icons** to signal anything.
- **No template hero layouts**: big centred headline, subtitle, two buttons, then three identical feature cards in a row.
- **No oversized rounding and heavy shadows** (`rounded-3xl`, `shadow-2xl`) by default. Use the theme radius and subtle borders.
- **No fake content.** No invented stats, testimonials, customer logos or "trusted by" strips.
- **Left-align body text.** Centre text only for short, single-purpose blocks such as empty states.
- **Motion has a purpose.** Animate only to show a change of state. No bouncing, floating or attention-seeking animation.
- **Density fits the job.** Dashboards and tables for landlords should be compact and scannable, not spaced out like a marketing page.
- **Mobile first.** Tenants mostly use low-end Android phones on slow data. Every screen must work at 360px wide.

## 4. No AI slop: writing

Applies to UI copy, code comments, commit messages, docs and chat replies about this project.

- **No em dashes (—) or en dashes (–).** Use a full stop, comma, colon or brackets instead. A plain hyphen is fine inside words and number ranges written as "1 to 5".
- **No hype words:** seamless, effortless, robust, leverage, elevate, unlock, empower, delve, cutting-edge, game-changer, revolutionise, supercharge, next-level, world-class, harness, unleash, tapestry, journey (for non-travel), "in today's fast-paced world".
- **No filler structures:** "Whether you're X or Y...", "It's not just X, it's Y", "Say goodbye to...", groups of three adjectives, rhetorical questions in headings.
- **No exclamation marks** in UI copy.
- **Sentence case** for headings, buttons, labels and menu items ("Record payment", not "Record Payment").
- **Plain and specific.** Say what happens: "Send reminder to 4 tenants" beats "Streamline your communications".
- **Local context.** Amounts in KES (`KES 25,000`), M-Pesa terms tenants know (Paybill, account number, confirmation code), Kenyan phone format (`+254 7XX XXX XXX`).
- **Code comments explain why**, not what the code already says. No "This function handles..." comments.

## 5. Before you finish

Run the slop check and fix every hit. It scans `app`, `components`, `hooks` and `lib` for dashes, wide tracking, gradient text, hard-coded colours and hype words (rules in `scripts/check-slop.mjs`):

```powershell
pnpm check:slop
```

Then check:

- [ ] Nothing duplicated that should be a shared component
- [ ] New components are in the right folder and accept `className`
- [ ] `"use client"` only where needed
- [ ] Copy is sentence case, plain, with no banned words or dashes
- [ ] Screen checked at 360px wide
- [ ] `pnpm lint` and `pnpm build` pass
