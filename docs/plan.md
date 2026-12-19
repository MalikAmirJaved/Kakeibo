# Plan

## Status

Core v1 flows live: tabs + edit modal, SQLite, add/edit/delete expense, home summary, history, budgets, monthly review.

## Milestones

### M0 — Docs & decisions

- [x] Product constraints (offline, no login)
- [x] Tech stack chosen (Expo, Uniwind, SQLite, etc.)
- [x] Navigation: React Navigation bottom tabs + stack for edit
- [x] Default currency: PKR (editable later via settings table)

### M1 — Scaffold

- [x] Create Expo TypeScript app
- [x] Hello World Kakeibo screen
- [x] Install Uniwind + latest Tailwind
- [x] Install React Navigation, expo-sqlite, Zustand, RHF, date-fns
- [x] Basic tab shell (Home, History, Add, Budget, Review)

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
- [x] Edit expense (History tap → modal)

### M4 — Review & polish

- [x] Monthly review summary
- [x] Empty states with next actions, date validation, basic a11y labels
- [x] Currency editable in Budget; Home month pager + income nudge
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

- Custom categories beyond seeded list?
