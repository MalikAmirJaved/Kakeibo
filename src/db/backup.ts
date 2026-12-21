import { getDb } from '@/db/client';
import type { Category, CategoryType, Transaction, TransactionKind } from '@/types';


export type BackupPayload = {
  version: 1;
  exportedAt: string;
  settings: Record<string, string>;
  categories: Category[];
  transactions: Transaction[];
};

const CATEGORY_TYPES = new Set<CategoryType>(['needs', 'wants', 'culture', 'unexpected']);

export async function buildBackupPayload(): Promise<BackupPayload> {
  const db = await getDb();
  const [settingsRows, categories, transactions] = await Promise.all([
    db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings'),
    db.getAllAsync<Category>('SELECT * FROM categories ORDER BY id ASC'),
    db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY id ASC'),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: Object.fromEntries(settingsRows.map((row) => [row.key, row.value])),
    categories,
    transactions,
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

  const payload = data as Partial<BackupPayload>;
  if (payload.version !== 1) {
    throw new Error('Unsupported backup version.');
  }
  if (!payload.settings || typeof payload.settings !== 'object') {
    throw new Error('Backup is missing settings.');
  }
  if (!Array.isArray(payload.categories) || !Array.isArray(payload.transactions)) {
    throw new Error('Backup is missing categories or transactions.');
  }

  const categories: Category[] = [];
  for (const category of payload.categories) {
    if (!category || typeof category.name !== 'string' || !CATEGORY_TYPES.has(category.type)) {
      throw new Error('Backup has an invalid category.');
    }
    categories.push({
      id: Number(category.id),
      name: category.name,
      type: category.type,
      budget_amount: Number(category.budget_amount) || 0,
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
    const kind: TransactionKind = tx.kind === 'income' ? 'income' : 'expense';
    transactions.push({
      id: Number(tx.id),
      amount: tx.amount,
      category_id: tx.category_id ?? null,
      note: tx.note ?? '',
      date: tx.date,
      created_at: tx.created_at || new Date().toISOString(),
      kind,
    });
  }

  return {
    version: 1,
    exportedAt: typeof payload.exportedAt === 'string' ? payload.exportedAt : new Date().toISOString(),
    settings: payload.settings as Record<string, string>,
    categories,
    transactions,
  };
}


/** Replaces all local data with the backup. Offline only. */
export async function restoreBackupPayload(payload: BackupPayload): Promise<void> {
  const db = await getDb();

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM transactions;
      DELETE FROM categories;
      DELETE FROM settings;
      DELETE FROM sqlite_sequence WHERE name IN ('transactions', 'categories');
    `);

    for (const [key, value] of Object.entries(payload.settings)) {
      await db.runAsync(
        'INSERT INTO settings (key, value) VALUES (?, ?)',
        key,
        String(value),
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
        `INSERT INTO transactions (id, amount, category_id, note, date, created_at, kind)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        tx.id,
        tx.amount,
        tx.category_id,
        tx.note ?? '',
        tx.date,
        tx.created_at || new Date().toISOString(),
        tx.kind === 'income' ? 'income' : 'expense',
      );
    }

  });
}
