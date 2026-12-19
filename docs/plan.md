# Plan

## Status

Core v1 flows live: tabs, SQLite, add expense, home summary, history, budgets.

## Milestones

### M0 — Docs & decisions

- [x] Product constraints (offline, no login)
- [x] Tech stack chosen (Expo, Uniwind, SQLite, etc.)
- [x] Navigation: React Navigation bottom tabs
- [x] Default currency: PKR (editable later via settings table)

### M1 — Scaffold

- [x] Create Expo TypeScript app
- [x] Hello World Kakeibo screen
- [x] Install Uniwind + latest Tailwind
- [x] Install React Navigation, expo-sqlite, Zustand, RHF, date-fns
- [x] Basic tab shell (Home, History, Add, Budget)

### M2 — Database

- [x] Schema + open DB on launch
- [x] Seed default Kakeibo categories
- [x] CRUD for categories and transactions
- [x] Settings (currency, monthly income)

### M3 — Core flows

- [x] Add expense
- [x] Delete expense (long-press in History)
- [x] Home month summary (budget vs spent)
- [x] History list + month filter
- [x] Category budget screen
- [ ] Edit expense

### M4 — Review & polish

- [ ] Monthly review summary
- [ ] Empty states, validation, basic accessibility (partial)
- [ ] Optional charts
- [ ] Optional export/import

## Build order

1. Expo scaffold + Uniwind
2. Navigation shell
3. SQLite schema
4. Add expense + list
5. Budgets + home summary
6. Review screen

## Open questions

- Edit expense flow details
- Custom categories beyond seeded list?
