export type CategoryType = 'needs' | 'wants' | 'culture' | 'unexpected';

export type Category = {
  id: number;
  name: string;
  type: CategoryType;
  budget_amount: number;
  color: string;
  sort_order: number;
  created_at: string;
};

export type Transaction = {
  id: number;
  amount: number;
  category_id: number | null;
  note: string;
  date: string;
  created_at: string;
};

export type TransactionWithCategory = Transaction & {
  category_name: string | null;
  category_type: CategoryType | null;
  category_color: string | null;
};

export type AppSettings = {
  currency: string;
  monthlyIncome: number;
};
