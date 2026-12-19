# Plan

## Status

Expo TypeScript app scaffolded. Hello World screen live. Uniwind / nav / DB still pending.


## Milestones

### M0 — Docs & decisions

- [x] Product constraints (offline, no login)
- [x] Tech stack chosen (Expo, Uniwind, SQLite, etc.)
- [ ] Confirm navigation style (React Navigation tabs vs Expo Router)
- [ ] Confirm currency / locale defaults

### M1 — Scaffold

- [x] Create Expo TypeScript app
- [x] Hello World Kakeibo screen
- [ ] Install Uniwind + latest Tailwind
- [ ] Install React Navigation, expo-sqlite, Zustand, RHF, date-fns
- [ ] Basic tab shell (Home, History, Add, Budget)


### M2 — Database

- [ ] Schema + open DB on launch
- [ ] Seed default Kakeibo categories
- [ ] CRUD for categories and transactions
- [ ] Settings (currency, monthly income)

### M3 — Core flows

- [ ] Add expense
- [ ] Edit / delete expense
- [ ] Home month summary (budget vs spent)
- [ ] History list + month filter
- [ ] Category budget screen

### M4 — Review & polish

- [ ] Monthly review summary
- [ ] Empty states, validation, basic accessibility
- [ ] Optional charts
- [ ] Optional export/import

## Build order (when coding starts)

1. Expo scaffold + Uniwind
2. Navigation shell
3. SQLite schema
4. Add expense + list
5. Budgets + home summary
6. Review screen

## Open questions

- Default currency?
- Income as transactions vs settings value?
- Fixed Kakeibo types only, or fully custom categories?
