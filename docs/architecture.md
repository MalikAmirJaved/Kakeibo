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
| Home | Month summary + links; + adds expense; Add income sheet |
| Add entry | Bottom sheet with Expense / Income tabs (Expense default; + opens it) |
| Money log (History) | This month’s income + expenses; filters: type, wallet, spend type, category, where-from |
| Budgets | Currency, category limits, backup; income via Add income |


| Month review | Summary + spend-by-type bars |



## Data model (minimal)

### `wallets`

Seeded **Main** wallet (`is_main = 1`) is overall truth for Home/Review totals (sum of all wallets). Extra wallets always have `parent_id = Main`. Main name cannot be renamed or deleted. Each transaction has `wallet_id`.

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| name | text | Main is fixed |
| is_main | integer | 1 for Main |
| parent_id | integer FK nullable | null for Main; Main.id for others |
| sort_order | integer | |
| created_at | text | ISO |

### `categories`


All categories live in SQLite. Defaults are seeded on launch (missing names only). Users can add custom ones from expense category pickers (`+ Custom`) or Budgets. Parent category is optional (tap again to clear; one level of nesting).

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| name | text | |
| type | text | needs / wants / culture / unexpected |
| budget_amount | integer | Monthly limit in **cents** (×100); UI converts |
| color | text | Optional UI |
| sort_order | integer | |
| created_at | text | ISO |
| parent_id | integer FK nullable | Top-level when null; child inherits parent type |

### `transactions`

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| amount | integer | Always positive **cents** (×100); UI converts |
| kind | text | `expense` or `income` |
| category_id | integer FK | Nullable; used for expenses |
| wallet_id | integer FK | Required; defaults to Main |
| income_source | text | Income “where from”; empty for expenses |
| note | text | Optional note (expense or income) |

| date | text | Local `YYYY-MM-DD HH:mm` (legacy date-only still accepted) |
| created_at | text | ISO |



### `income_sources`

Saved “where from” chips for income. Defaults: Salary, Freelance, Gift, Other. Typing a new source on save adds it here.

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| name | text unique | |
| sort_order | integer | |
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
