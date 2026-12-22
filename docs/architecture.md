# Architecture

## High-level

```
UI (Expo RN + Uniwind)
  → Zustand (UI / session state)
  → Repositories / DB helpers
  → expo-sqlite (local only)
```

No network layer. No account login. Optional local app lock uses the phone’s own fingerprint, face, PIN, or pattern.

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

Navigation: **native stack only** (no bottom tabs). `Home` is the hub; `History`, `Budget`, and `Review` push (system/gesture back). `Add`, `EditExpense`, `EditIncome`, `EditTransfer`, and `PlannedPurchaseForm` open as **bottom sheets** (transparent modal + rounded sheet, tap dimmed area to dismiss).


## Screens (v1)

| Screen | Job |
|--------|-----|
| Home | Month summary for the selected wallet (Main = all); eye button hides money; + adds expense; Add income sheet |
| Add entry | Bottom sheet with Expense / Income / Transfer tabs (Expense default; + opens it) |
| Money log (History) | Date range + filters: type, wallet, spend type, category, where-from |
| Month review | Date range summary + spend-by-type bars |
| Budgets | Currency, app lock, category limits, backup; income via Add income |
| Planned purchases | List of planned buys with name, price range, date, status, and note |

## Data model (minimal)

### `wallets`

Seeded **Main** wallet (`is_main = 1`) is overall truth for Home/Review totals (sum of all wallets). Extra wallets always have `parent_id = Main`. Main name cannot be renamed or deleted. The app asks for an extra wallet on first launch and keeps that sheet open until one exists. The last extra wallet cannot be deleted. An extra wallet can be deleted only when its all-time balance is zero. New expenses and income use extra wallets only. Each transaction has `wallet_id`.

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
| kind | text | `expense`, `income`, or `transfer` |
| category_id | integer FK | Nullable; used for expenses |
| wallet_id | integer FK | Required. New expenses/income use an extra wallet. Transfer source wallet. |
| to_wallet_id | integer FK nullable | Transfer destination. Null for income and expenses. |
| income_source | text | Income “where from”; empty for expenses |
| note | text | Optional note (expense, income, or transfer) |

Transfers move money between **extra wallets only**. Main is overall truth and is not a from/to option. A transfer does not change overall income or spent.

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

### `planned_purchases`

Planning only — these rows do not change income, spent, or wallet balances.

| Field | Type | Notes |
|-------|------|-------|
| id | integer PK | |
| name | text | What you plan to buy |
| amount | integer | Lowest planned price in **cents** (×100); UI converts |
| amount_max | integer | Highest planned price in **cents**. Same as `amount` when the price is exact |
| status | text | `planned`, `bought`, or `cancelled` |
| date | text | Local `YYYY-MM-DD HH:mm` |
| note | text | Optional |
| created_at | text | ISO |

### `settings`

| Field | Type | Notes |
|-------|------|-------|
| key | text PK | e.g. `currency`, `monthly_income`, `month_start_day`, `app_lock_enabled`, `hide_money` |
| value | text | Store as string; parse in app |


## Rules for agents

- Prefer SQLite queries in one `db/` module — do not scatter raw SQL in screens
- Keep UI dumb; load/save through store or repository helpers
- Do not add network calls or auth without an explicit product decision
