import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
  updateCategoryBudget,
} from '@/db/categories';
import { initDatabase } from '@/db';
import { getSettings, setCurrency, setMonthlyIncome } from '@/db/settings';
import {
  createTransaction,
  deleteTransaction,
  getMonthSpentByCategory,
  getMonthTotalIncome,
  getMonthTotalSpent,
  listTransactionsForMonth,
  updateTransaction,
} from '@/db/transactions';
import type { AppSettings, Category, CategoryType, TransactionWithCategory } from '@/types';
import { create } from 'zustand';

type MoneyInput = {
  amount: number;
  note: string;
  date: string;
  categoryId?: number | null;
};

type AppState = {
  ready: boolean;
  loading: boolean;
  error: string | null;
  selectedMonth: Date;
  categories: Category[];
  transactions: TransactionWithCategory[];
  spentByCategory: Record<number, number>;
  monthSpent: number;
  monthIncome: number;
  settings: AppSettings;
  init: () => Promise<void>;
  refresh: () => Promise<void>;
  setSelectedMonth: (month: Date) => Promise<void>;
  addExpense: (input: MoneyInput & { categoryId: number | null }) => Promise<void>;
  addIncome: (input: MoneyInput) => Promise<void>;
  updateExpense: (
    input: MoneyInput & { id: number; categoryId: number | null },
  ) => Promise<void>;
  updateIncome: (input: MoneyInput & { id: number }) => Promise<void>;
  removeExpense: (id: number) => Promise<void>;
  removeTransaction: (id: number) => Promise<void>;
  saveCategoryBudget: (id: number, amount: number) => Promise<void>;
  addCategory: (input: {
    name: string;
    type: CategoryType;
    budgetAmount: number;
    parentId?: number | null;
  }) => Promise<number>;
  editCategory: (input: {
    id: number;
    name: string;
    type: CategoryType;
    budgetAmount: number;
    parentId?: number | null;
  }) => Promise<void>;

  removeCategory: (id: number) => Promise<void>;
  saveMonthlyIncome: (amount: number) => Promise<void>;
  saveCurrency: (currency: string) => Promise<void>;
};

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  loading: false,
  error: null,
  selectedMonth: new Date(),
  categories: [],
  transactions: [],
  spentByCategory: {},
  monthSpent: 0,
  monthIncome: 0,
  settings: { currency: 'PKR', monthlyIncome: 0 },

  init: async () => {
    try {
      set({ loading: true, error: null });
      await initDatabase();
      await get().refresh();
      set({ ready: true });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to open database' });
    } finally {
      set({ loading: false });
    }
  },

  refresh: async () => {
    const month = get().selectedMonth;
    const [categories, transactions, spentByCategory, monthSpent, monthIncome, settings] =
      await Promise.all([
        listCategories(),
        listTransactionsForMonth(month),
        getMonthSpentByCategory(month),
        getMonthTotalSpent(month),
        getMonthTotalIncome(month),
        getSettings(),
      ]);
    set({
      categories,
      transactions,
      spentByCategory,
      monthSpent,
      monthIncome,
      settings,
    });
  },

  setSelectedMonth: async (month) => {
    set({ selectedMonth: month });
    await get().refresh();
  },

  addExpense: async (input) => {
    await createTransaction({
      amount: input.amount,
      categoryId: input.categoryId,
      note: input.note,
      date: input.date,
      kind: 'expense',
    });
    await get().refresh();
  },

  addIncome: async (input) => {
    await createTransaction({
      amount: input.amount,
      categoryId: null,
      note: input.note,
      date: input.date,
      kind: 'income',
    });
    await get().refresh();
  },

  updateExpense: async (input) => {
    await updateTransaction({
      id: input.id,
      amount: input.amount,
      categoryId: input.categoryId,
      note: input.note,
      date: input.date,
      kind: 'expense',
    });
    await get().refresh();
  },

  updateIncome: async (input) => {
    await updateTransaction({
      id: input.id,
      amount: input.amount,
      categoryId: null,
      note: input.note,
      date: input.date,
      kind: 'income',
    });
    await get().refresh();
  },

  removeExpense: async (id) => {
    await deleteTransaction(id);
    await get().refresh();
  },

  removeTransaction: async (id) => {
    await deleteTransaction(id);
    await get().refresh();
  },

  saveCategoryBudget: async (id, amount) => {
    await updateCategoryBudget(id, amount);
    await get().refresh();
  },

  addCategory: async (input) => {
    const id = await createCategory(input);
    await get().refresh();
    return id;
  },

  editCategory: async (input) => {
    await updateCategory(input);
    await get().refresh();
  },

  removeCategory: async (id) => {
    await deleteCategory(id);
    await get().refresh();
  },

  saveMonthlyIncome: async (amount) => {
    await setMonthlyIncome(amount);
    await get().refresh();
  },

  saveCurrency: async (currency) => {
    await setCurrency(currency);
    await get().refresh();
  },
}));
