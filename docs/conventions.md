# Conventions

For humans and AI agents working in this repo.

## Before coding

1. Read `docs/product.md`, `docs/techstack.md`, `docs/architecture.md`, `docs/plan.md`
2. Respect hard constraints: **no login, no server, local DB only**
3. Prefer the smallest change that matches the current milestone

## Stack rules

- Style with **Uniwind + Tailwind** — do not introduce NativeWind
- Persist with **expo-sqlite** — do not use AsyncStorage as the main database
- UI state with **Zustand** — do not add Redux
- Do not add auth, API clients, or cloud SDKs unless product docs change

## Code style

- TypeScript for app code
- **Always import with `@/`** → `src/` via `tsconfig.json` (Expo Metro — no Babel alias plugin)
  - Good: `import { APP_NAME } from '@/constants/app'`
  - Bad: `import { APP_NAME } from '../../constants/app'`
- Style with Uniwind `className` (import `@/global.css` in `src/App.tsx`)
- Keep screens/components under `src/` — Uniwind only scans from `src/global.css` downward
- Keep screens thin; put SQL and business logic in `db/` / helpers
- Name files clearly: `ExpenseForm.tsx`, `useMonthSummary.ts`, etc.
- Avoid drive-by refactors and unrelated files

## Docs hygiene

- When adding a library, update `docs/techstack.md`
- When changing product scope, update `docs/product.md`
- When finishing a milestone item, check it off in `docs/plan.md`
- When schema/screens change, update `docs/architecture.md`

## UX

- Keep UI **simple, clear, and user-friendly**
- See `docs/ux.md` and `docs/testing.md`

## Testing

- Preferred emulator: **Medium_Phone_API_37.0**
- After UI or functionality changes, **test on the emulator yourself**
- If Metro/Expo is already running, **reuse it** — do not start another server; refresh/reload instead
- Fix UI/UX and functional issues before finishing

## Agent notes

- This folder is the shared context for other AI agents
- Do not invent backend requirements
- Do not start large features outside the active milestone without asking
- After every successful change set, **send a ready-to-use commit message** in chat (do not create the git commit unless the user asks)
