# bdgt

A personal finance app for one person, on an iPhone. Three questions in five seconds:

1. **How much can I spend today?** One big safe-to-spend number.
2. **Am I on track this month?** Budgets per category with a pace marker.
3. **Am I getting richer?** Net worth, savings rate and goals over time.

Private by design: an installable PWA with everything in IndexedDB on the phone. No bank logins, no accounts, no servers, no analytics. JSON backups, CSV export.

## Features

- **Safe to spend:** the tighter of your flexible budget and your real cash (after bills before payday, expected income and planned savings), split over the days to payday. Today's spend comes out of today only.
- **Add in three seconds:** in-app keypad open immediately, recent categories first, payee autocomplete, category guessed from history and rules, one-tap **quick payees**, undo toast. Paste key reads `3.20;Starbucks` from the clipboard (iOS Wallet automation → Shortcuts).
- **Budgets:** simple monthly limits per category, optional **rollover**, per-period overrides, pace marker, projection, payday-based periods (e.g. 25th → 24th). Bills make a category *fixed*.
- **Recurring:** bills and income with auto-post (idempotent, catches up when the app opens), mark paid, skip.
- **Subscription detective:** finds same-payee, similar-amount charges at a weekly/monthly/yearly rhythm in your history and offers to track them.
- **Can I afford it?** Type a price: verdict, new daily budget, days of allowance it eats, and hours of work it costs.
- **Cooling-off wishlist:** park an impulse buy for 48h. Skip it and it counts as money not spent.
- **Stats:** monthly review, income vs spending, net worth line, savings rate, spend by weekday, calendar **heatmap** of daily spend vs budget, category bars with movers, subscriptions per month/year.
- **Habits:** weekly score (on-budget days, logging, wants within budget, saving), week streaks at 70+, **no-spend check-ins** with their own streak, 30+ milestones (first €1k, emergency fund, debt free, savings-rate and net-worth tiers…).
- **CSV import:** generic column mapper with delimiter, date-format and decimal-mark detection, debit/credit columns, duplicate detection, remembered layouts and payee → category rules.
- **Accounts:** cash, current, savings, credit card, investment and loan; balance snapshots for investments and loans feed net worth.

## Stack

Vite · React 19 · TypeScript (strict) · Dexie · vite-plugin-pwa · lucide-react · Vitest + fake-indexeddb · bun. Design language: [`docs/DESIGN.md`](docs/DESIGN.md).

```sh
bun install
bun run dev        # http://localhost:5173/bdgt/
bun run test
bun run build
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/`.
