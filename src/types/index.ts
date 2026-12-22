export type CategoryType = 'needs' | 'wants' | 'culture' | 'unexpected';

export type TransactionKind = 'expense' | 'income' | 'transfer';

export type PlannedPurchaseStatus = 'planned' | 'bought' | 'cancelled';

export type Wallet = {
  id: number;
  name: string;
  is_main: number;
  parent_id: number | null;
  sort_order: number;
  created_at: string;
};

export type IncomeSource = {
  id: number;
  name: string;
  sort_order: number;
  created_at: string;
};


export type Category = {
  id: number;
  name: string;
  type: CategoryType;
  budget_amount: number;
  color: string;
  sort_order: number;
  created_at: string;
  /** Null = top-level; otherwise points at another category. */
  parent_id: number | null;
};

export type Transaction = {
  id: number;
  amount: number;
  category_id: number | null;
  note: string;
  date: string;
  created_at: string;
  kind: TransactionKind;
  wallet_id: number;
  /** Destination wallet for transfers; null for income and expenses. */
  to_wallet_id: number | null;
  /** Income “where from”; empty for expenses. */
  income_source: string;
};


export type TransactionWithCategory = Transaction & {
  category_name: string | null;
  category_type: CategoryType | null;
  category_color: string | null;
  wallet_name: string | null;
  to_wallet_name: string | null;
};


export type PlannedPurchase = {
  id: number;
  name: string;
  /** Lowest planned price. */
  amount: number;
  /** Highest planned price. Same as amount when the price is exact. */
  amount_max: number;
  status: PlannedPurchaseStatus;
  date: string;
  note: string;
  created_at: string;
};

export type AppSettings = {
  currency: string;
  /** @deprecated Prefer logged income entries; kept for backup compatibility. */
  monthlyIncome: number;
  selectedWalletId: number | null;
  appLockEnabled: boolean;
  hideMoney: boolean;
};

