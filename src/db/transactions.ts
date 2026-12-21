import { getDb } from '@/db/client';
import { ensureMainWallet } from '@/db/wallets';
import type { Transaction, TransactionKind, TransactionWithCategory } from '@/types';
import { dateRangeBounds, monthRange } from '@/utils/dates';
import { fromCents, toCents } from '@/utils/money';

const SELECT_WITH_CATEGORY = `
  SELECT t.*,
         c.name as category_name,
         c.type as category_type,
         c.color as category_color,
         w.name as wallet_name
  FROM transactions t
  LEFT JOIN categories c ON c.id = t.category_id
  LEFT JOIN wallets w ON w.id = t.wallet_id
`;

function normalizeKind(kind: string | null | undefined): TransactionKind {
  return kind === 'income' ? 'income' : 'expense';
}

function mapRow(row: TransactionWithCategory): TransactionWithCategory {
  return {
    ...row,
    kind: normalizeKind(row.kind),
    amount: fromCents(row.amount),
    wallet_id: row.wallet_id,
    income_source: row.income_source ?? '',
  };
}


export async function listTransactionsInRange(
  fromDate: string,
  toDate: string,
  walletId?: number | null,
): Promise<TransactionWithCategory[]> {
  const db = await getDb();
  const { start, end } = dateRangeBounds(fromDate, toDate);

  if (walletId != null) {
    const rows = await db.getAllAsync<TransactionWithCategory>(
      `${SELECT_WITH_CATEGORY}
       WHERE t.date >= ? AND t.date <= ? AND t.wallet_id = ?
       ORDER BY t.date DESC, t.id DESC`,
      start,
      end,
      walletId,
    );
    return rows.map(mapRow);
  }

  const rows = await db.getAllAsync<TransactionWithCategory>(
    `${SELECT_WITH_CATEGORY}
     WHERE t.date >= ? AND t.date <= ?
     ORDER BY t.date DESC, t.id DESC`,
    start,
    end,
  );
  return rows.map(mapRow);
}

export async function listTransactionsForMonth(
  month: Date,
  walletId?: number | null,
): Promise<TransactionWithCategory[]> {
  const { start, end } = monthRange(month);
  return listTransactionsInRange(start.slice(0, 10), end.slice(0, 10), walletId);
}

async function resolveWalletId(walletId?: number | null): Promise<number> {
  if (walletId != null && Number.isFinite(walletId)) return walletId;
  const main = await ensureMainWallet();
  return main.id;
}

export async function createTransaction(input: {
  amount: number;
  categoryId: number | null;
  note: string;
  date: string;
  kind?: TransactionKind;
  walletId?: number | null;
  incomeSource?: string;
}): Promise<void> {
  const db = await getDb();
  const walletId = await resolveWalletId(input.walletId);
  const kind = input.kind ?? 'expense';
  const incomeSource = kind === 'income' ? (input.incomeSource ?? '').trim() : '';
  await db.runAsync(
    `INSERT INTO transactions (amount, category_id, note, date, created_at, kind, wallet_id, income_source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    toCents(input.amount),
    input.categoryId,
    input.note.trim(),
    input.date,
    new Date().toISOString(),
    kind,
    walletId,
    incomeSource,
  );
}

export async function updateTransaction(input: {
  id: number;
  amount: number;
  categoryId: number | null;
  note: string;
  date: string;
  kind?: TransactionKind;
  walletId?: number | null;
  incomeSource?: string;
}): Promise<void> {
  const db = await getDb();
  const amount = toCents(input.amount);
  const walletId = await resolveWalletId(input.walletId);
  const incomeSource =
    input.kind === 'income' ? (input.incomeSource ?? '').trim() : (input.incomeSource ?? '').trim();
  if (input.kind) {
    await db.runAsync(
      `UPDATE transactions
       SET amount = ?, category_id = ?, note = ?, date = ?, kind = ?, wallet_id = ?, income_source = ?
       WHERE id = ?`,
      amount,
      input.categoryId,
      input.note.trim(),
      input.date,
      input.kind,
      walletId,
      input.kind === 'income' ? incomeSource : '',
      input.id,
    );
    return;
  }

  await db.runAsync(
    `UPDATE transactions
     SET amount = ?, category_id = ?, note = ?, date = ?, wallet_id = ?, income_source = ?
     WHERE id = ?`,
    amount,
    input.categoryId,
    input.note.trim(),
    input.date,
    walletId,
    incomeSource,
    input.id,
  );
}


export async function getTransactionById(id: number): Promise<TransactionWithCategory | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<TransactionWithCategory>(
    `${SELECT_WITH_CATEGORY}
     WHERE t.id = ?`,
    id,
  );
  return row ? mapRow(row) : null;
}

export async function deleteTransaction(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}

export async function getSpentByCategoryInRange(
  fromDate: string,
  toDate: string,
): Promise<Record<number, number>> {
  const db = await getDb();
  const { start, end } = dateRangeBounds(fromDate, toDate);
  const rows = await db.getAllAsync<{ category_id: number | null; total: number }>(
    `SELECT category_id, SUM(amount) as total
     FROM transactions
     WHERE date >= ? AND date <= ? AND kind = 'expense'
     GROUP BY category_id`,
    start,
    end,
  );

  const map: Record<number, number> = {};
  for (const row of rows) {
    if (row.category_id != null) map[row.category_id] = fromCents(row.total ?? 0);
  }
  return map;
}

export async function getMonthSpentByCategory(month: Date): Promise<Record<number, number>> {
  const { start, end } = monthRange(month);
  return getSpentByCategoryInRange(start.slice(0, 10), end.slice(0, 10));
}

/** Overall (all wallets) — Main source of truth. */
export async function getTotalSpentInRange(fromDate: string, toDate: string): Promise<number> {
  const db = await getDb();
  const { start, end } = dateRangeBounds(fromDate, toDate);
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) as total
     FROM transactions
     WHERE date >= ? AND date <= ? AND kind = 'expense'`,
    start,
    end,
  );
  return fromCents(row?.total ?? 0);
}

export async function getMonthTotalSpent(month: Date): Promise<number> {
  const { start, end } = monthRange(month);
  return getTotalSpentInRange(start.slice(0, 10), end.slice(0, 10));
}

/** Overall (all wallets) — Main source of truth. */
export async function getTotalIncomeInRange(fromDate: string, toDate: string): Promise<number> {
  const db = await getDb();
  const { start, end } = dateRangeBounds(fromDate, toDate);
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) as total
     FROM transactions
     WHERE date >= ? AND date <= ? AND kind = 'income'`,
    start,
    end,
  );
  return fromCents(row?.total ?? 0);
}

export async function getMonthTotalIncome(month: Date): Promise<number> {
  const { start, end } = monthRange(month);
  return getTotalIncomeInRange(start.slice(0, 10), end.slice(0, 10));
}

export type { Transaction };
