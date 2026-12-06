# bdgt

Personal iPhone finance PWA: safe-to-spend today, budget pace, net worth, goals, habits. React 19, TypeScript strict, Vite, Dexie (IndexedDB, on-device only), bun, Vitest. Deployed to GitHub Pages on every push to `main`. Sibling of `../wrk` (same stack and design).

- **Design:** all UI follows `docs/DESIGN.md` (Iron · Mono tokens, components, motion). Read it before touching UI. Bars animate scale only; size them with insets, never with an inline `transform` (the keyframe would override it).
- **Money** is integer cents everywhere (`src/domain/money.ts`). Never floats; parse and format only through `Money`.
- **Logic** lives in pure functions under `src/domain/` with tests. Screens read `Model` from `src/screens/model.ts` (and `gamify.ts`) and never compute money logic inline.
- **Key rules:** transfers are never spend/income (`kindOf`); categories with an active recurring bill are *fixed* (no pace, excluded from the flexible pool); safe-to-spend = min(flexible budget left, cash left after bills + expected income − savings still planned) ÷ days to payday. Periods run payday → day before next payday, keyed by start date.
- **Workflow:** commit straight to `main`, no branches. Before pushing: `bunx tsc --noEmit`, `bun run test`, `bun run build`.
- **Dev:** `bun run dev` → http://localhost:5173/bdgt/ (Settings → or welcome screen → demo data).
