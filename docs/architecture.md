# Architecture

## High-level

```
UI (Expo RN + Uniwind)
  → Zustand (UI / session state)
  → Repositories / DB helpers
  → expo-sqlite (local only)
```

No network layer. No auth layer.

## Suggested folders

```
src/
  global.css    # Tailwind + Uniwind entry
  constants/
  screens/
  components/
  navigation/
  db/           # schema, migrations, queries
  store/        # Zustand stores
  types/
  utils/        # dates, currency format
```

`@/*` maps to `./src/*`.

App entry: `index.ts` → `src/App.tsx`. Keep UI under `src/` so Uniwind (`src/global.css`) can scan `className`s. Files outside `src/` need `@source` in `global.css`.

Navigation: **native stack only** (no bottom tabs). `Home` is the hub; `History`, `Budget`, and `Review` push (system/gesture back). `Add` and `EditExpense` open as **bottom sheets** (transparent modal + rounded sheet, tap dimmed area to dismiss).


## Screens (v1)

| Screen | Job |
|--------|-----|
| Home | Month summary + clear links to every other screen |
| Add Expense | Create transaction (modal from +) |
| Expenses (History) | List / edit / delete by month |
| Budgets & income | Money basics + category limit list; add/edit in sheet; backup secondary |

| Month review | Summary + spend-by-type bars |



## Data model (minimal)

### `categories`

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| name | text | |
| type | text | needs / wants / culture / unexpected (or custom) |
| budget_amount | real | Monthly limit |
| color | text | Optional UI |
| sort_order | integer | |
| created_at | text | ISO |

### `transactions`

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| amount | real | Always positive; type distinguishes expense/income if needed |
| category_id | integer FK | Nullable for uncategorized |
| note | text | Optional |
| date | text | ISO date |
| created_at | text | ISO |

### `settings`

| Field | Type | Notes |
|-------|------|-------|
| key | text PK | e.g. `currency`, `monthly_income`, `month_start_day` |
| value | text | Store as string; parse in app |

## Rules for agents

- Prefer SQLite queries in one `db/` module — do not scatter raw SQL in screens
- Keep UI dumb; load/save through store or repository helpers
- Do not add network calls or auth without an explicit product decision
