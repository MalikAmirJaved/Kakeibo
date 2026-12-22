import { getDb } from '@/db/client';
import type { PlannedPurchase } from '@/types';
import { fromCents, toCents } from '@/utils/money';

function mapRow(row: PlannedPurchase): PlannedPurchase {
  return {
    ...row,
    amount: fromCents(row.amount),
    note: row.note ?? '',
  };
}

export async function listPlannedPurchases(): Promise<PlannedPurchase[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<PlannedPurchase>(
    'SELECT * FROM planned_purchases ORDER BY date ASC, id ASC',
  );
  return rows.map(mapRow);
}

export async function getPlannedPurchaseById(id: number): Promise<PlannedPurchase | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<PlannedPurchase>(
    'SELECT * FROM planned_purchases WHERE id = ?',
    id,
  );
  return row ? mapRow(row) : null;
}

export async function createPlannedPurchase(input: {
  name: string;
  amount: number;
  date: string;
  note: string;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Name is required');
  await db.runAsync(
    `INSERT INTO planned_purchases (name, amount, date, note, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    name,
    toCents(input.amount),
    input.date,
    input.note.trim(),
    new Date().toISOString(),
  );
}

export async function updatePlannedPurchase(input: {
  id: number;
  name: string;
  amount: number;
  date: string;
  note: string;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Name is required');
  await db.runAsync(
    `UPDATE planned_purchases
     SET name = ?, amount = ?, date = ?, note = ?
     WHERE id = ?`,
    name,
    toCents(input.amount),
    input.date,
    input.note.trim(),
    input.id,
  );
}

export async function deletePlannedPurchase(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM planned_purchases WHERE id = ?', id);
}
