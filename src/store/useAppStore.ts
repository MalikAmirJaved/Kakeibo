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
  getMonthTotalSpent,
  listTransactionsForMonth,
  updateTransaction,
} from '@/db/transactions';
import type { AppSettings, Category, CategoryType, TransactionWithCategory } from '@/types';
import { create } from 'zustand';

type AppState = {
  ready: boolean;
  loading: boolean;
  error: string | null;
  selectedMonth: Date;
  categories: Category[];
  transactions: TransactionWithCategory[];
  spentByCategory: Record<number, number>;
  monthSpent: number;
  settings: AppSettings;
  init: () => Promise<void>;
  refresh: () => Promise<void>;
  setSelectedMonth: (month: Date) => Promise<void>;
  addExpense: (input: {
    amount: number;
    categoryId: number | null;
    note: string;
    date: string;
  }) => Promise<void>;
  updateExpense: (input: {
    id: number;
    amount: number;
    categoryId: number | null;
    note: string;
    date: string;
  }) => Promise<void>;
  removeExpense: (id: number) => Promise<void>;
  saveCategoryBudget: (id: number, amount: number) => Promise<void>;
  addCategory: (input: {
    name: string;
    type: CategoryType;
    budgetAmount: number;
  }) => Promise<void>;
  editCategory: (input: {
    id: number;
    name: string;
    type: CategoryType;
    budgetAmount: number;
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
    const [categories, transactions, spentByCategory, monthSpent, settings] = await Promise.all([
      listCategories(),
      listTransactionsForMonth(month),
      getMonthSpentByCategory(month),
      getMonthTotalSpent(month),
      getSettings(),
    ]);
    set({ categories, transactions, spentByCategory, monthSpent, settings });
  },

  setSelectedMonth: async (month) => {
    set({ selectedMonth: month });
    await get().refresh();
  },

  addExpense: async (input) => {
    await createTransaction(input);
    await get().refresh();
  },

  updateExpense: async (input) => {
    await updateTransaction(input);
    await get().refresh();
  },

  removeExpense: async (id) => {
    await deleteTransaction(id);
    await get().refresh();
  },

  saveCategoryBudget: async (id, amount) => {
    await updateCategoryBudget(id, amount);
    await get().refresh();
  },

  addCategory: async (input) => {
    await createCategory(input);
    await get().refresh();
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
