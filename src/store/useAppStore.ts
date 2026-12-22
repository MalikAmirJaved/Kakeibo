import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
  updateCategoryBudget,
} from '@/db/categories';
import { initDatabase } from '@/db';
import {
  getSettings,
  setAppLockEnabled,
  setCurrency,
  setHideMoney,
  setMonthlyIncome,
  setSetting,
} from '@/db/settings';
import {
  createTransaction,
  createTransfer,
  deleteTransaction,
  getMonthSpentByCategory,
  getMonthTotalIncome,
  getMonthTotalSpent,
  listTransactionsForMonth,
  updateTransaction,
  updateTransfer as saveTransfer,
} from '@/db/transactions';
import { ensureIncomeSource, listIncomeSources } from '@/db/incomeSources';
import {
  createWallet,
  deleteWallet,
  getMainWallet,
  listWallets,
  renameWallet,
} from '@/db/wallets';
import type {
  AppSettings,
  Category,
  CategoryType,
  IncomeSource,
  TransactionWithCategory,
  Wallet,
} from '@/types';
import { create } from 'zustand';

type MoneyInput = {
  amount: number;
  note: string;
  date: string;
  categoryId?: number | null;
  walletId: number;
  incomeSource?: string;
};

type AppState = {
  ready: boolean;
  loading: boolean;
  error: string | null;
  categories: Category[];
  wallets: Wallet[];
  incomeSources: IncomeSource[];
  selectedWalletId: number | null;
  transactions: TransactionWithCategory[];
  spentByCategory: Record<number, number>;
  monthSpent: number;
  monthIncome: number;
  settings: AppSettings;
  init: () => Promise<void>;
  refresh: () => Promise<void>;
  setSelectedWalletId: (walletId: number) => Promise<void>;
  addExpense: (input: MoneyInput & { categoryId: number | null }) => Promise<void>;
  addIncome: (input: MoneyInput & { incomeSource: string }) => Promise<void>;
  addTransfer: (input: {
    amount: number;
    fromWalletId: number;
    toWalletId: number;
    note: string;
    date: string;
  }) => Promise<void>;
  updateExpense: (
    input: MoneyInput & { id: number; categoryId: number | null },
  ) => Promise<void>;
  updateIncome: (input: MoneyInput & { id: number; incomeSource: string }) => Promise<void>;
  updateTransfer: (input: {
    id: number;
    amount: number;
    fromWalletId: number;
    toWalletId: number;
    note: string;
    date: string;
  }) => Promise<void>;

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
  addWallet: (name: string) => Promise<number>;
  editWallet: (id: number, name: string) => Promise<void>;
  removeWallet: (id: number) => Promise<void>;
  saveMonthlyIncome: (amount: number) => Promise<void>;
  saveCurrency: (currency: string) => Promise<void>;
  saveAppLockEnabled: (enabled: boolean) => Promise<void>;
  saveHideMoney: (hidden: boolean) => Promise<void>;
};

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  loading: false,
  error: null,
  categories: [],
  wallets: [],
  incomeSources: [],
  selectedWalletId: null,

  transactions: [],
  spentByCategory: {},
  monthSpent: 0,
  monthIncome: 0,
  settings: {
    currency: 'PKR',
    monthlyIncome: 0,
    selectedWalletId: null,
    appLockEnabled: false,
    hideMoney: false,
  },


  init: async () => {
    try {
      set({ loading: true, error: null });
      await initDatabase();
      const [wallets, main, settings] = await Promise.all([
        listWallets(),
        getMainWallet(),
        getSettings(),
      ]);
      const saved = settings.selectedWalletId;
      const selectedWalletId =
        saved != null && wallets.some((w) => w.id === saved) ? saved : main.id;
      set({ wallets, selectedWalletId, settings });
      await get().refresh();
      set({ ready: true });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to open database' });
    } finally {
      set({ loading: false });
    }
  },

  refresh: async () => {
    const month = new Date();
    const main = await getMainWallet();

    const [
      categories,
      wallets,
      incomeSources,
      transactions,
      spentByCategory,
      monthSpent,
      monthIncome,
      settings,
    ] = await Promise.all([
      listCategories(),
      listWallets(),
      listIncomeSources(),
      listTransactionsForMonth(month),
      getMonthSpentByCategory(month),
      getMonthTotalSpent(month),
      getMonthTotalIncome(month),
      getSettings(),
    ]);

    let nextSelected = get().selectedWalletId;
    if (nextSelected == null || !wallets.some((w) => w.id === nextSelected)) {
      nextSelected = main.id;
    }

    set({
      categories,
      wallets,
      incomeSources,
      transactions,
      spentByCategory,
      monthSpent,
      monthIncome,
      settings,
      selectedWalletId: nextSelected,
    });
  },



  setSelectedWalletId: async (walletId) => {
    set({ selectedWalletId: walletId });
    await setSetting('selected_wallet_id', String(walletId));
    await get().refresh();
  },

  addExpense: async (input) => {
    await createTransaction({
      amount: input.amount,
      categoryId: input.categoryId,
      note: input.note,
      date: input.date,
      kind: 'expense',
      walletId: input.walletId,
    });
    await get().refresh();
  },

  addIncome: async (input) => {
    const incomeSource = await ensureIncomeSource(input.incomeSource || 'Income');
    await createTransaction({
      amount: input.amount,
      categoryId: null,
      note: input.note,
      date: input.date,
      kind: 'income',
      walletId: input.walletId,
      incomeSource,
    });
    await get().refresh();
  },

  addTransfer: async (input) => {
    await createTransfer(input);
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
      walletId: input.walletId,
    });
    await get().refresh();
  },

  updateIncome: async (input) => {
    const incomeSource = await ensureIncomeSource(input.incomeSource || 'Income');
    await updateTransaction({
      id: input.id,
      amount: input.amount,
      categoryId: null,
      note: input.note,
      date: input.date,
      kind: 'income',
      walletId: input.walletId,
      incomeSource,
    });
    await get().refresh();
  },

  updateTransfer: async (input) => {
    await saveTransfer(input);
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

  addWallet: async (name) => {
    const id = await createWallet(name);
    await get().refresh();
    return id;
  },

  editWallet: async (id, name) => {
    await renameWallet(id, name);
    await get().refresh();
  },

  removeWallet: async (id) => {
    await deleteWallet(id);
    const main = await getMainWallet();
    if (get().selectedWalletId === id) {
      set({ selectedWalletId: main.id });
      await setSetting('selected_wallet_id', String(main.id));
    }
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

  saveAppLockEnabled: async (enabled) => {
    await setAppLockEnabled(enabled);
    await get().refresh();
  },

  saveHideMoney: async (hidden) => {
    await setHideMoney(hidden);
    set({ settings: { ...get().settings, hideMoney: hidden } });
  },
}));
