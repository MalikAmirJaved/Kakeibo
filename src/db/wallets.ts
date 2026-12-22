import { getDb } from '@/db/client';
import type { Wallet } from '@/types';
import { fromCents } from '@/utils/money';

export const MAIN_WALLET_NAME = 'Main';

export async function ensureMainWallet(): Promise<Wallet> {
  const db = await getDb();
  const existing = await db.getFirstAsync<Wallet>(
    'SELECT * FROM wallets WHERE is_main = 1 LIMIT 1',
  );
  if (existing) return existing;

  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO wallets (name, is_main, parent_id, sort_order, created_at)
     VALUES (?, 1, NULL, 0, ?)`,
    MAIN_WALLET_NAME,
    now,
  );
  const id = Number(result.lastInsertRowId);
  return {
    id,
    name: MAIN_WALLET_NAME,
    is_main: 1,
    parent_id: null,
    sort_order: 0,
    created_at: now,
  };
}

export async function listWallets(): Promise<Wallet[]> {
  const db = await getDb();
  await ensureMainWallet();
  return db.getAllAsync<Wallet>(
    'SELECT * FROM wallets ORDER BY is_main DESC, sort_order ASC, name ASC',
  );
}

export async function getMainWallet(): Promise<Wallet> {
  return ensureMainWallet();
}

export async function createWallet(name: string): Promise<number> {
  const db = await getDb();
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Wallet name is required');
  if (trimmed.toLowerCase() === MAIN_WALLET_NAME.toLowerCase()) {
    throw new Error('Main is reserved');
  }

  const main = await ensureMainWallet();
  const maxSort = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sort_order) as m FROM wallets',
  );
  const sortOrder = (maxSort?.m ?? 0) + 1;

  const result = await db.runAsync(
    `INSERT INTO wallets (name, is_main, parent_id, sort_order, created_at)
     VALUES (?, 0, ?, ?, ?)`,
    trimmed,
    main.id,
    sortOrder,
    new Date().toISOString(),
  );
  return Number(result.lastInsertRowId);
}

export async function renameWallet(id: number, name: string): Promise<void> {
  const db = await getDb();
  const wallet = await db.getFirstAsync<Wallet>('SELECT * FROM wallets WHERE id = ?', id);
  if (!wallet) throw new Error('Wallet not found');
  if (wallet.is_main === 1) throw new Error('Main wallet name cannot be changed');

  const trimmed = name.trim();
  if (!trimmed) throw new Error('Wallet name is required');
  if (trimmed.toLowerCase() === MAIN_WALLET_NAME.toLowerCase()) {
    throw new Error('Main is reserved');
  }

  await db.runAsync('UPDATE wallets SET name = ? WHERE id = ?', trimmed, id);
}

/** All-time wallet balance in major units: income − spent + transfers in − transfers out. */
export async function getWalletBalance(id: number): Promise<number> {
  return fromCents(await getWalletBalanceCents(id));
}

async function getWalletBalanceCents(id: number): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ balance: number | null }>(
    `SELECT
       COALESCE(SUM(CASE WHEN kind = 'income' AND wallet_id = ? THEN amount ELSE 0 END), 0)
       - COALESCE(SUM(CASE WHEN kind = 'expense' AND wallet_id = ? THEN amount ELSE 0 END), 0)
       + COALESCE(SUM(CASE WHEN kind = 'transfer' AND to_wallet_id = ? THEN amount ELSE 0 END), 0)
       - COALESCE(SUM(CASE WHEN kind = 'transfer' AND wallet_id = ? THEN amount ELSE 0 END), 0)
       AS balance
     FROM transactions`,
    id,
    id,
    id,
    id,
  );
  return Number(row?.balance ?? 0);
}

export async function deleteWallet(id: number): Promise<void> {
  const db = await getDb();
  const wallet = await db.getFirstAsync<Wallet>('SELECT * FROM wallets WHERE id = ?', id);
  if (!wallet) throw new Error('Wallet not found');
  if (wallet.is_main === 1) throw new Error('Main wallet cannot be deleted');

  const balanceCents = await getWalletBalanceCents(id);
  if (balanceCents !== 0) {
    throw new Error('Clear this wallet balance to zero first');
  }

  const extraCount = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) as n FROM wallets WHERE is_main = 0',
  );
  if ((extraCount?.n ?? 0) <= 1) {
    throw new Error('Keep at least one extra wallet');
  }

  const main = await ensureMainWallet();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE transactions SET wallet_id = ? WHERE wallet_id = ?',
      main.id,
      id,
    );
    await db.runAsync(
      'UPDATE transactions SET to_wallet_id = ? WHERE to_wallet_id = ?',
      main.id,
      id,
    );
    await db.runAsync(
      `DELETE FROM transactions
       WHERE kind = 'transfer' AND wallet_id = to_wallet_id`,
    );
    await db.runAsync('DELETE FROM wallets WHERE id = ?', id);
  });
}
