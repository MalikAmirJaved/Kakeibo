import { getDb } from '@/db/client';
import type { Transaction, TransactionKind, TransactionWithCategory } from '@/types';
import { monthRange } from '@/utils/dates';
import { fromCents, toCents } from '@/utils/money';

const SELECT_WITH_CATEGORY = `
  SELECT t.*,
         c.name as category_name,
         c.type as category_type,
         c.color as category_color
  FROM transactions t
  LEFT JOIN categories c ON c.id = t.category_id
`;

function normalizeKind(kind: string | null | undefined): TransactionKind {
  return kind === 'income' ? 'income' : 'expense';
}

function mapRow(row: TransactionWithCategory): TransactionWithCategory {
  return {
    ...row,
    kind: normalizeKind(row.kind),
    amount: fromCents(row.amount),
  };
}

export async function listTransactionsForMonth(month: Date): Promise<TransactionWithCategory[]> {
  const db = await getDb();
  const { start, end } = monthRange(month);
  const rows = await db.getAllAsync<TransactionWithCategory>(
    `${SELECT_WITH_CATEGORY}
     WHERE t.date >= ? AND t.date <= ?
     ORDER BY t.date DESC, t.id DESC`,
    start,
    end,
  );
  return rows.map(mapRow);
}

export async function createTransaction(input: {
  amount: number;
  categoryId: number | null;
  note: string;
  date: string;
  kind?: TransactionKind;
}): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO transactions (amount, category_id, note, date, created_at, kind)
     VALUES (?, ?, ?, ?, ?, ?)`,
    toCents(input.amount),
    input.categoryId,
    input.note.trim(),
    input.date,
    new Date().toISOString(),
    input.kind ?? 'expense',
  );
}

export async function updateTransaction(input: {
  id: number;
  amount: number;
  categoryId: number | null;
  note: string;
  date: string;
  kind?: TransactionKind;
}): Promise<void> {
  const db = await getDb();
  const amount = toCents(input.amount);
  if (input.kind) {
    await db.runAsync(
      `UPDATE transactions
       SET amount = ?, category_id = ?, note = ?, date = ?, kind = ?
       WHERE id = ?`,
      amount,
      input.categoryId,
      input.note.trim(),
      input.date,
      input.kind,
      input.id,
    );
    return;
  }

  await db.runAsync(
    `UPDATE transactions
     SET amount = ?, category_id = ?, note = ?, date = ?
     WHERE id = ?`,
    amount,
    input.categoryId,
    input.note.trim(),
    input.date,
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

export async function getMonthSpentByCategory(month: Date): Promise<Record<number, number>> {
  const db = await getDb();
  const { start, end } = monthRange(month);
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

export async function getMonthTotalSpent(month: Date): Promise<number> {
  const db = await getDb();
  const { start, end } = monthRange(month);
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) as total
     FROM transactions
     WHERE date >= ? AND date <= ? AND kind = 'expense'`,
    start,
    end,
  );
  return fromCents(row?.total ?? 0);
}

export async function getMonthTotalIncome(month: Date): Promise<number> {
  const db = await getDb();
  const { start, end } = monthRange(month);
  const row = await db.getFirstAsync<{ total: number | null }>(
    `SELECT SUM(amount) as total
     FROM transactions
     WHERE date >= ? AND date <= ? AND kind = 'income'`,
    start,
    end,
  );
  return fromCents(row?.total ?? 0);
}

export type { Transaction };
