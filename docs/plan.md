# Plan

## Status

v1 complete: tabs + edit modal, SQLite, expenses, budgets, custom categories, review bars, local JSON backup.

## Milestones

### M0 — Docs & decisions

- [x] Product constraints (offline, no login)
- [x] Tech stack chosen (Expo, Uniwind, SQLite, etc.)
- [x] Navigation: React Navigation stack; Home as hub (no bottom tabs)
- [x] Default currency: PKR (editable later via settings table)


### M1 — Scaffold

- [x] Create Expo TypeScript app
- [x] Hello World Kakeibo screen
- [x] Install Uniwind + latest Tailwind
- [x] Install React Navigation, expo-sqlite, Zustand, RHF, date-fns
- [x] Stack shell (Home hub → History, Add, Budget, Review)


### M2 — Database

- [x] Schema + open DB on launch
- [x] Seed default Kakeibo categories
- [x] CRUD for categories and transactions
- [x] Settings (currency, monthly income)

### M3 — Core flows

- [x] Add expense
- [x] Delete expense (long-press in History)
- [x] Home month summary (budget vs spent)
- [x] History list (current month)
- [x] Category budget screen
- [x] Edit expense (History tap → modal)

### M4 — Review & polish

- [x] Monthly review summary
- [x] Empty states with next actions, date validation, basic a11y labels
- [x] Currency editable in Budget; Home month pager + income nudge
- [x] Spend-by-type bars on Review
- [x] Local JSON export/import (Budget → Backup)
- [x] Custom categories (add / edit / delete)

## Build order

1. Expo scaffold + Uniwind
2. Navigation shell
3. SQLite schema
4. Add expense + list
5. Budgets + home summary
6. Review screen
7. Categories + backup + simple charts

### M5 — Wallets

- [x] Main wallet seeded; name locked
- [x] Extra wallets connected to Main; Budgets manage + Home/Add switch
- [x] Transactions carry wallet_id; overall totals = all wallets

### M6 — Planned purchases

- [x] Store planned buys with name, price range, date, status, and note
- [x] Home link, list, add / edit / delete; backup includes planned purchases
- [x] Filter planned purchases by status; still-planned total uses the price range

### M7 — App lock

- [x] Optional native phone lock (fingerprint, face, PIN, pattern)
- [x] Lock immediately when the app goes to the background
- [x] Hide money with the eye button; reveal with phone lock; requires app lock

## Open questions

- (none for v1)

