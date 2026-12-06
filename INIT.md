# bdgt: kickoff brief

> Read this first, then `docs/DESIGN.md`. This file is the starting spec for a new session. Build it the way **wrk** (`../wrk`) was built: same stack, same design language, same workflow.

## What it is
A personal finance app for one person, used daily on an iPhone. It answers three questions in under five seconds:
1. **How much can I spend today?** One big "safe to spend" number.
2. **Am I on track this month?** Budgets per category, with pace.
3. **Am I getting richer?** Net worth and savings goals over time.

It should be fast to log (under 3 seconds per expense), private (no bank logins, no servers) and motivating (streaks and milestones for good money habits), just like wrk is for training.

## Non-negotiables (same as wrk)
- **PWA on GitHub Pages**, installable to the iPhone home screen, offline-first.
- **All data on the device** (IndexedDB via Dexie). No accounts, no backend, no analytics. JSON export/import for backups, plus a backup reminder.
- **Design:** `docs/DESIGN.md` (Iron · Mono), exactly: tokens, components, motion system, don'ts. Copy patterns from wrk: `src/ui/app.css`, `src/ui/kit.tsx` (Card, Segmented with sliding thumb, NumInput, CountUp, Toggle…), `src/ui/charts.tsx` (LineChart, BarChart, ComboChart, Ring, Sparkline), the tab bar with its gliding lens, screen transitions, grouped settings lists.
- **Logic** in pure, unit-tested functions under `src/domain/`; screens never compute money logic inline.
- **Money is integer minor units** (cents). Never floats. One `Money` helper for formatting, parsing ("12,50" and "12.50") and rounding.
- **Workflow:** commit straight to `main`, no branches. `bunx tsc --noEmit && bun run test && bun run build` before every push. GitHub Actions deploys to Pages.

## Stack (copy from wrk)
Vite + React 19 + TypeScript strict, Dexie + dexie-react-hooks, vite-plugin-pwa (autoUpdate + `registerSW({ immediate: true })`), lucide-react, Vitest + fake-indexeddb, **bun**. Hash router (`#/...`). Base path `/bdgt/`.
Reuse wrk's PWA lessons:
- iOS 26 standalone bottom-gap fix (`--vp-gap`)
- `min-height: 100dvh`
- inputs at 17px or larger
- 44px tap targets
- route animations with `animation-fill-mode: backwards`, because a leftover transform breaks `position: fixed`

## Data model (first draft)
```ts
Account      { id, name, kind: 'cash'|'checking'|'savings'|'credit'|'investment'|'loan', currency, openingBalance: Cents, archived }
Category     { id, name, icon (lucide name), group: 'needs'|'wants'|'savings'|'income', archived }
Transaction  { id, date: 'YYYY-MM-DD', amount: Cents /* −expense, +income */, accountId, categoryId?, payee?, note?,
               transferId? /* paired transfer between accounts */, recurringId?, createdAt }
Budget       { id, month: 'YYYY-MM', categoryId, limit: Cents }   // or a rolling default per category
Recurring    { id, name, amount: Cents, accountId, categoryId, cadence: 'weekly'|'monthly'|'yearly', nextDate, autoPost: boolean }
Goal         { id, name, target: Cents, accountId?, by?: date }   // savings goals
Snapshot     { date, accountId, balance: Cents }                  // optional manual balance checks for investments/net worth
Settings     { currency (default EUR), monthStartDay (payday, e.g. 1 or 25), incomePlan, onboarded, celebrated[], meals-style "quick payees" }
```

## Core logic (src/domain, all tested)
- **Safe to spend today** = (remaining flexible budget this period − upcoming bills before payday − planned savings) ÷ days left until payday. Show it together with "per day" and "this week".
- **Budget pace:** spent vs limit vs how far through the period we are, giving a status of on track / tight / over, plus a projected end-of-month figure.
- **Recurring:** compute upcoming occurrences, flag what's due soon, auto-post on the date if `autoPost`.
- **Net worth** over time from accounts, transactions and snapshots.
- **Insights:** biggest movers vs last month, subscriptions total, spending by weekday, savings rate %.
- **Weekly review + score (0–100):** stayed under the daily allowance, logged every day, no impulse category over budget, savings transfer made. Week streaks at 70+. Milestones: first €1k saved, 3- and 6-month emergency fund, 30 days within budget, debt paid off, savings rate tiers, net worth tiers. Same pattern as wrk's `score.ts` and `milestones.ts`.

## Screens (tab bar: Today · Add · Budget · Stats)
- **Today:** the safe-to-spend hero (big CountUp number plus a ring of the period used), a week strip of daily spend vs allowance, upcoming bills (next 7 days), recent transactions, goal progress, score card, backup reminder.
- **Add** (the most important screen): a big amount field with the keypad open immediately, expense/income/transfer segmented control, category grid (icons, recent first), account, payee with autocomplete from history, date (default today). Saved **quick payees** (like wrk's saved meals): "Coffee €3.20" in one tap. Undo toast.
- **Budget:** categories grouped needs / wants / savings, with a bar each (spent/limit, pace marker for today), tap to see transactions and edit the limit. Month switcher.
- **Stats:** Overview (monthly review, spending vs income combo chart, net worth line, savings rate), Categories (donut-free: horizontal bars, trends), Recurring (subscriptions list and yearly total), Trophies.
- **Settings:** accounts, categories, budgets defaults, recurring, goals, currency and payday, data (export/import/CSV import/wipe), run setup again.

## Getting data in
1. **Manual Add** must be excellent, because this is 90% of use.
2. **CSV import** from bank exports: a column-mapping screen, date/amount format detection, duplicate detection (date + amount + payee hash), and category rules ("payee contains LIDL → Groceries") that are remembered.
3. **iOS Shortcuts:** the Wallet "Transaction" automation (tap Apple Pay) can pass amount and merchant. Links like `#/add?amount=3.20&payee=Starbucks&account=card` open the Add screen prefilled for a one-tap confirm. Note wrk's lesson: Shortcuts open Safari, whose storage is separate from the home-screen app. Prefer prefill-and-confirm, or a clipboard import button, over silent writes.

## First-run setup
Currency and payday → accounts with current balances → monthly income → pick budget categories (sensible defaults with amounts as % of income, 50/30/20 as a starting suggestion) → recurring bills (rent, phone, subscriptions) → done.

## Build order
1. Scaffold (copy wrk's config, CSS tokens, kit, charts, router, PWA setup, Pages workflow).
2. Domain: money, budget pace, safe-to-spend, recurring, with tests.
3. DB: schema, seed categories, repo, backup, with tests.
4. Add screen plus Today.
5. Budget screen.
6. Stats.
7. Settings and editors.
8. Onboarding.
9. CSV import.
10. Gamification.
11. QA pass at 390px.
12. README showcase.

## Open questions (ask the user before step 2)
- Budgeting style: **envelope / zero-based** (every euro assigned) or **simple monthly limits per category**? (Default suggestion: simple limits plus a safe-to-spend number.)
- Which bank(s), to know the CSV formats to support first?
- Payday and pay frequency, and whether to roll unused budget into next month.
- Track investments and loans now, or later?
