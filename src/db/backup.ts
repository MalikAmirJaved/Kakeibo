import { getDb } from '@/db/client';
import type {
  Category,
  CategoryType,
  IncomeSource,
  PlannedPurchase,
  Transaction,
  TransactionKind,
  Wallet,
} from '@/types';
import { toCents } from '@/utils/money';
import { normalizePlannedPurchaseStatus } from '@/utils/plannedPurchases';

export type BackupPayload = {
  /** 1 = major; 2 = cents; 3 = +wallets; 4 = +income_sources; 5 = +transfers; 6 = +planned purchases; 7 = +planned price range and status */
  version: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  exportedAt: string;
  settings: Record<string, string>;
  wallets: Wallet[];
  incomeSources: IncomeSource[];
  categories: Category[];
  transactions: Transaction[];
  plannedPurchases: PlannedPurchase[];
};

const CATEGORY_TYPES = new Set<CategoryType>(['needs', 'wants', 'culture', 'unexpected']);

export async function buildBackupPayload(): Promise<BackupPayload> {
  const db = await getDb();
  const [settingsRows, wallets, incomeSources, categories, transactions, plannedPurchases] =
    await Promise.all([
      db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings'),
      db.getAllAsync<Wallet>('SELECT * FROM wallets ORDER BY id ASC'),
      db.getAllAsync<IncomeSource>('SELECT * FROM income_sources ORDER BY id ASC'),
      db.getAllAsync<Category>('SELECT * FROM categories ORDER BY id ASC'),
      db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY id ASC'),
      db.getAllAsync<PlannedPurchase>('SELECT * FROM planned_purchases ORDER BY id ASC'),
    ]);

  return {
    version: 7,
    exportedAt: new Date().toISOString(),
    settings: Object.fromEntries(settingsRows.map((row) => [row.key, row.value])),
    wallets,
    incomeSources,
    categories,
    transactions,
    plannedPurchases,
  };
}

export function parseBackupPayload(raw: string): BackupPayload {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('File is not valid JSON.');
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Backup file is empty or invalid.');
  }

  const payload = data as Partial<BackupPayload> & { income_sources?: IncomeSource[] };
  if (
    payload.version !== 1 &&
    payload.version !== 2 &&
    payload.version !== 3 &&
    payload.version !== 4 &&
    payload.version !== 5 &&
    payload.version !== 6 &&
    payload.version !== 7
  ) {
    throw new Error('Unsupported backup version.');
  }
  if (!payload.settings || typeof payload.settings !== 'object') {
    throw new Error('Backup is missing settings.');
  }
  if (!Array.isArray(payload.categories) || !Array.isArray(payload.transactions)) {
    throw new Error('Backup is missing categories or transactions.');
  }

  const asCents = payload.version >= 2;

  const wallets: Wallet[] = [];
  if (Array.isArray(payload.wallets)) {
    for (const wallet of payload.wallets) {
      if (!wallet || typeof wallet.name !== 'string') {
        throw new Error('Backup has an invalid wallet.');
      }
      wallets.push({
        id: Number(wallet.id),
        name: wallet.name,
        is_main: wallet.is_main ? 1 : 0,
        parent_id: wallet.parent_id ?? null,
        sort_order: wallet.sort_order ?? 0,
        created_at: wallet.created_at || new Date().toISOString(),
      });
    }
  }

  const incomeSources: IncomeSource[] = [];
  const rawSources = payload.incomeSources ?? payload.income_sources;
  if (Array.isArray(rawSources)) {
    for (const source of rawSources) {
      if (!source || typeof source.name !== 'string') {
        throw new Error('Backup has an invalid income source.');
      }
      incomeSources.push({
        id: Number(source.id),
        name: source.name,
        sort_order: source.sort_order ?? 0,
        created_at: source.created_at || new Date().toISOString(),
      });
    }
  }

  const categories: Category[] = [];
  for (const category of payload.categories) {
    if (!category || typeof category.name !== 'string' || !CATEGORY_TYPES.has(category.type)) {
      throw new Error('Backup has an invalid category.');
    }
    const majorOrCents = Number(category.budget_amount) || 0;
    categories.push({
      id: Number(category.id),
      name: category.name,
      type: category.type,
      budget_amount: asCents ? majorOrCents : toCents(majorOrCents),
      color: category.color || '#57534e',
      sort_order: category.sort_order ?? 0,
      created_at: category.created_at || new Date().toISOString(),
      parent_id: category.parent_id ?? null,
    });
  }

  const transactions: Transaction[] = [];
  for (const tx of payload.transactions) {
    if (!tx || typeof tx.amount !== 'number' || typeof tx.date !== 'string') {
      throw new Error('Backup has an invalid transaction.');
    }
    const kind: TransactionKind =
      tx.kind === 'income' ? 'income' : tx.kind === 'transfer' ? 'transfer' : 'expense';
    let incomeSource = tx.income_source ?? '';
    let note = tx.note ?? '';
    // Legacy: income note was the source
    if (kind === 'income' && !incomeSource && note) {
      incomeSource = note;
      note = '';
    }
    if (kind === 'transfer' && (tx.to_wallet_id == null || Number(tx.to_wallet_id) <= 0)) {
      throw new Error('Backup has a transfer with no destination wallet.');
    }
    transactions.push({
      id: Number(tx.id),
      amount: asCents ? tx.amount : toCents(tx.amount),
      category_id: tx.category_id ?? null,
      note,
      date: tx.date,
      created_at: tx.created_at || new Date().toISOString(),
      kind,
      wallet_id: tx.wallet_id != null ? Number(tx.wallet_id) : 0,
      to_wallet_id: kind === 'transfer' ? Number(tx.to_wallet_id) : null,
      income_source: kind === 'income' ? incomeSource : '',
    });
  }

  const plannedPurchases: PlannedPurchase[] = [];
  if (Array.isArray(payload.plannedPurchases)) {
    for (const item of payload.plannedPurchases) {
      if (!item || typeof item.name !== 'string' || typeof item.date !== 'string') {
        throw new Error('Backup has an invalid planned purchase.');
      }
      const majorOrCents = Number(item.amount) || 0;
      const amount = asCents ? majorOrCents : toCents(majorOrCents);
      const maxRaw = item.amount_max != null ? Number(item.amount_max) : majorOrCents;
      const amountMax = asCents ? maxRaw || amount : toCents(maxRaw || majorOrCents);
      plannedPurchases.push({
        id: Number(item.id),
        name: item.name,
        amount,
        amount_max: amountMax < amount ? amount : amountMax,
        status: normalizePlannedPurchaseStatus(item.status),
        date: item.date,
        note: item.note ?? '',
        created_at: item.created_at || new Date().toISOString(),
      });
    }
  }

  const settings = { ...(payload.settings as Record<string, string>) };
  if (!asCents && settings.monthly_income != null) {
    const major = Number(settings.monthly_income);
    if (Number.isFinite(major)) settings.monthly_income = String(toCents(major));
  }
  settings.money_as_cents = '1';

  return {
    version: 7,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : new Date().toISOString(),
    settings,
    wallets,
    incomeSources,
    categories,
    transactions,
    plannedPurchases,
  };
}

/** Replaces all local data with the backup. Offline only. */
export async function restoreBackupPayload(payload: BackupPayload): Promise<void> {
  const db = await getDb();

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM transactions;
      DELETE FROM planned_purchases;
      DELETE FROM categories;
      DELETE FROM wallets;
      DELETE FROM income_sources;
      DELETE FROM settings;
      DELETE FROM sqlite_sequence WHERE name IN ('transactions', 'planned_purchases', 'categories', 'wallets', 'income_sources');
    `);

    for (const [key, value] of Object.entries(payload.settings)) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?)',
        key,
        String(value),
      );
    }

    let wallets = payload.wallets;
    if (wallets.length === 0) {
      const now = new Date().toISOString();
      await db.runAsync(
        `INSERT INTO wallets (id, name, is_main, parent_id, sort_order, created_at)
         VALUES (1, 'Main', 1, NULL, 0, ?)`,
        now,
      );
      wallets = [
        {
          id: 1,
          name: 'Main',
          is_main: 1,
          parent_id: null,
          sort_order: 0,
          created_at: now,
        },
      ];
    } else {
      const sorted = [...wallets].sort((a, b) => b.is_main - a.is_main || a.id - b.id);
      for (const wallet of sorted) {
        await db.runAsync(
          `INSERT INTO wallets (id, name, is_main, parent_id, sort_order, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          wallet.id,
          wallet.name,
          wallet.is_main ? 1 : 0,
          wallet.parent_id,
          wallet.sort_order ?? 0,
          wallet.created_at || new Date().toISOString(),
        );
      }
    }

    const mainId = wallets.find((w) => w.is_main === 1)?.id ?? wallets[0]?.id ?? 1;

    for (const source of payload.incomeSources) {
      await db.runAsync(
        `INSERT INTO income_sources (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)`,
        source.id,
        source.name,
        source.sort_order ?? 0,
        source.created_at || new Date().toISOString(),
      );
    }

    for (const category of payload.categories) {
      await db.runAsync(
        `INSERT INTO categories (id, name, type, budget_amount, color, sort_order, created_at, parent_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        category.id,
        category.name,
        category.type,
        category.budget_amount,
        category.color || '#57534e',
        category.sort_order ?? 0,
        category.created_at || new Date().toISOString(),
        category.parent_id ?? null,
      );
    }

    for (const tx of payload.transactions) {
      await db.runAsync(
        `INSERT INTO transactions (id, amount, category_id, note, date, created_at, kind, wallet_id, to_wallet_id, income_source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        tx.id,
        tx.amount,
        tx.category_id,
        tx.note ?? '',
        tx.date,
        tx.created_at || new Date().toISOString(),
        tx.kind === 'income' ? 'income' : tx.kind === 'transfer' ? 'transfer' : 'expense',
        tx.wallet_id && tx.wallet_id > 0 ? tx.wallet_id : mainId,
        tx.kind === 'transfer' && tx.to_wallet_id && tx.to_wallet_id > 0 ? tx.to_wallet_id : null,
        tx.kind === 'income' ? tx.income_source ?? '' : '',
      );
    }

    for (const item of payload.plannedPurchases ?? []) {
      await db.runAsync(
        `INSERT INTO planned_purchases (id, name, amount, amount_max, status, date, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        item.id,
        item.name,
        item.amount,
        item.amount_max ?? item.amount,
        normalizePlannedPurchaseStatus(item.status),
        item.date,
        item.note ?? '',
        item.created_at || new Date().toISOString(),
      );
    }
  });
}
