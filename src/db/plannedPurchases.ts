import { getDb } from '@/db/client';
import type { PlannedPurchase, PlannedPurchaseStatus } from '@/types';
import { fromCents, toCents } from '@/utils/money';
import { normalizePlannedPurchaseStatus } from '@/utils/plannedPurchases';

function mapRow(row: PlannedPurchase): PlannedPurchase {
  const amount = fromCents(row.amount);
  const amountMax = fromCents(row.amount_max ?? row.amount);
  return {
    ...row,
    amount,
    amount_max: amountMax,
    status: normalizePlannedPurchaseStatus(row.status),
    note: row.note ?? '',
  };
}

function assertPriceRange(amount: number, amountMax: number): void {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Enter a lowest price greater than zero');
  }
  if (!Number.isFinite(amountMax) || amountMax <= 0) {
    throw new Error('Enter a highest price greater than zero');
  }
  if (amountMax < amount) {
    throw new Error('Highest price must be the same or more than the lowest price');
  }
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
  amountMax: number;
  status: PlannedPurchaseStatus;
  date: string;
  note: string;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Name is required');
  assertPriceRange(input.amount, input.amountMax);
  await db.runAsync(
    `INSERT INTO planned_purchases (name, amount, amount_max, status, date, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    name,
    toCents(input.amount),
    toCents(input.amountMax),
    normalizePlannedPurchaseStatus(input.status),
    input.date,
    input.note.trim(),
    new Date().toISOString(),
  );
}

export async function updatePlannedPurchase(input: {
  id: number;
  name: string;
  amount: number;
  amountMax: number;
  status: PlannedPurchaseStatus;
  date: string;
  note: string;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Name is required');
  assertPriceRange(input.amount, input.amountMax);
  await db.runAsync(
    `UPDATE planned_purchases
     SET name = ?, amount = ?, amount_max = ?, status = ?, date = ?, note = ?
     WHERE id = ?`,
    name,
    toCents(input.amount),
    toCents(input.amountMax),
    normalizePlannedPurchaseStatus(input.status),
    input.date,
    input.note.trim(),
    input.id,
  );
}

export async function deletePlannedPurchase(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM planned_purchases WHERE id = ?', id);
}
