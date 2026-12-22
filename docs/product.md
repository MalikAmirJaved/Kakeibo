# Product

## What is Kakeibo

Kakeibo is a Japanese household budgeting method:

1. Record income
2. Plan spending by category
3. Track actual spending
4. Review the month (what went well / what to change)

Classic category groups: **Needs**, **Wants**, **Culture**, **Unexpected**.

## App goals

- Simple personal budget tracker on phone
- Fully offline
- Fast to log expenses
- Clear monthly view: planned vs spent

## Hard constraints

- **No login**
- **No server**
- **Local database only** (device storage)
- Expo React Native app

## Core features (v1)

- Add / edit / delete income entries (like expenses)
- Define categories + monthly budget amounts
- Add / edit / delete expenses
- Home: income vs spent for the month
- Money log: this month’s income + expenses
- Simple monthly review summary (+ spend bars)
- Custom categories (add / edit / delete)
- Wallets: default Main (overall truth); extra wallets linked to Main
- At least one extra wallet is required before logging; the last extra wallet cannot be deleted
- An extra wallet can be deleted only after its balance is zero
- Expense and income go to extra wallets (Main is overall, not a logging wallet)
- Transfer money between extra wallets (Main is not a transfer from/to option)
- Home balance follows the selected wallet; Main shows all wallets
- Planned purchases: name, price range, date, status, and note for things you plan to buy
- Optional app lock with the phone fingerprint, face, PIN, or pattern; locks immediately when leaving the app
- Hide money with the eye button; showing amounts again needs the phone lock, and hiding needs app lock turned on
- Local JSON export / import (device only)



## Non-goals (v1)

- Multi-user / shared households
- Bank sync
- Cloud sync
- Social / accounts

