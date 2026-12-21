import { getDb } from '@/db/client';

export async function migrate(): Promise<void> {
  const db = await getDb();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      budget_amount REAL NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#57534e',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER,
      note TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'expense',
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  const txColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(transactions)');
  const hasKind = txColumns.some((column) => column.name === 'kind');
  if (!hasKind) {
    await db.execAsync(
      `ALTER TABLE transactions ADD COLUMN kind TEXT NOT NULL DEFAULT 'expense'`,
    );
  }

  const categoryColumns = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(categories)',
  );
  const hasParentId = categoryColumns.some((column) => column.name === 'parent_id');
  if (!hasParentId) {
    await db.execAsync('ALTER TABLE categories ADD COLUMN parent_id INTEGER');
  }
}
