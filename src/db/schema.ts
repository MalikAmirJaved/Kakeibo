import { getDb } from '@/db/client';
import { ensureDefaultIncomeSources } from '@/db/incomeSources';
import { ensureMainWallet } from '@/db/wallets';


const MONEY_AS_CENTS_KEY = 'money_as_cents';


export async function migrate(): Promise<void> {
  const db = await getDb();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS wallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_main INTEGER NOT NULL DEFAULT 0,
      parent_id INTEGER,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (parent_id) REFERENCES wallets(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      budget_amount INTEGER NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#57534e',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount INTEGER NOT NULL,
      category_id INTEGER,
      note TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      kind TEXT NOT NULL DEFAULT 'expense',
      wallet_id INTEGER,
      to_wallet_id INTEGER,
      income_source TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
      FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT,
      FOREIGN KEY (to_wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT
    );


    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS income_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS planned_purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      amount INTEGER NOT NULL,
      amount_max INTEGER,
      status TEXT NOT NULL DEFAULT 'planned',
      date TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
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

  await migrateMoneyToCents();
  await migrateWallets();
  await migrateIncomeSources();
  await migrateTransfers();
  await migratePlannedPurchases();
}

async function migratePlannedPurchases(): Promise<void> {
  const db = await getDb();
  const columns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(planned_purchases)');
  const names = new Set(columns.map((column) => column.name));

  if (!names.has('amount_max')) {
    await db.execAsync('ALTER TABLE planned_purchases ADD COLUMN amount_max INTEGER');
  }
  await db.runAsync(
    'UPDATE planned_purchases SET amount_max = amount WHERE amount_max IS NULL',
  );

  if (!names.has('status')) {
    await db.execAsync(
      `ALTER TABLE planned_purchases ADD COLUMN status TEXT NOT NULL DEFAULT 'planned'`,
    );
  }
}

async function migrateTransfers(): Promise<void> {
  const db = await getDb();
  const txColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(transactions)');
  const hasToWalletId = txColumns.some((column) => column.name === 'to_wallet_id');
  if (!hasToWalletId) {
    await db.execAsync('ALTER TABLE transactions ADD COLUMN to_wallet_id INTEGER');
  }
}

/** Seed default sources and move legacy income notes into income_source. */
async function migrateIncomeSources(): Promise<void> {
  const db = await getDb();
  await ensureDefaultIncomeSources();


  const txColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(transactions)');
  const hasIncomeSource = txColumns.some((column) => column.name === 'income_source');
  if (!hasIncomeSource) {
    await db.execAsync(
      `ALTER TABLE transactions ADD COLUMN income_source TEXT NOT NULL DEFAULT ''`,
    );
  }

  // Old income used `note` as “where from”.
  await db.runAsync(
    `UPDATE transactions
     SET income_source = note, note = ''
     WHERE kind = 'income'
       AND (income_source IS NULL OR income_source = '')
       AND note IS NOT NULL
       AND trim(note) != ''`,
  );
}

/** Seed Main wallet and attach every transaction to a wallet. */
async function migrateWallets(): Promise<void> {
  const db = await getDb();

  const main = await ensureMainWallet();


  const txColumns = await db.getAllAsync<{ name: string }>('PRAGMA table_info(transactions)');
  const hasWalletId = txColumns.some((column) => column.name === 'wallet_id');
  if (!hasWalletId) {
    await db.execAsync('ALTER TABLE transactions ADD COLUMN wallet_id INTEGER');
  }

  await db.runAsync(
    'UPDATE transactions SET wallet_id = ? WHERE wallet_id IS NULL',
    main.id,
  );
}

/** One-time: convert major-unit REAL values to integer minor units (×100). */
async function migrateMoneyToCents(): Promise<void> {
  const db = await getDb();
  const flag = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    MONEY_AS_CENTS_KEY,
  );
  if (flag?.value === '1') return;

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE transactions SET amount = CAST(ROUND(amount * 100) AS INTEGER)',
    );
    await db.runAsync(
      'UPDATE categories SET budget_amount = CAST(ROUND(budget_amount * 100) AS INTEGER)',
    );

    const income = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      'monthly_income',
    );
    if (income?.value != null) {
      const major = Number(income.value);
      if (Number.isFinite(major)) {
        await db.runAsync(
          `INSERT INTO settings (key, value) VALUES (?, ?)
           ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          'monthly_income',
          String(Math.round(major * 100)),
        );
      }
    }

    await db.runAsync(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      MONEY_AS_CENTS_KEY,
      '1',
    );
  });
}
