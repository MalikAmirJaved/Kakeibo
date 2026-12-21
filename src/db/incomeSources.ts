import { DEFAULT_INCOME_SOURCES } from '@/constants/incomeSources';
import { getDb } from '@/db/client';
import type { IncomeSource } from '@/types';

export async function ensureDefaultIncomeSources(): Promise<void> {
  const db = await getDb();
  const existing = await db.getAllAsync<{ name: string }>('SELECT name FROM income_sources');
  const names = new Set(existing.map((row) => row.name.trim().toLowerCase()));
  const now = new Date().toISOString();

  let sort = existing.length;
  for (const name of DEFAULT_INCOME_SOURCES) {
    if (names.has(name.toLowerCase())) continue;
    sort += 1;
    await db.runAsync(
      `INSERT INTO income_sources (name, sort_order, created_at) VALUES (?, ?, ?)`,
      name,
      sort,
      now,
    );
  }
}

export async function listIncomeSources(): Promise<IncomeSource[]> {
  const db = await getDb();
  await ensureDefaultIncomeSources();
  return db.getAllAsync<IncomeSource>(
    'SELECT * FROM income_sources ORDER BY sort_order ASC, name ASC',
  );
}

/** Insert if missing; returns the saved name. */
export async function ensureIncomeSource(name: string): Promise<string> {
  const db = await getDb();
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Source name is required');

  const existing = await db.getFirstAsync<IncomeSource>(
    'SELECT * FROM income_sources WHERE lower(name) = lower(?) LIMIT 1',
    trimmed,
  );
  if (existing) return existing.name;

  const maxSort = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sort_order) as m FROM income_sources',
  );
  await db.runAsync(
    `INSERT INTO income_sources (name, sort_order, created_at) VALUES (?, ?, ?)`,
    trimmed,
    (maxSort?.m ?? 0) + 1,
    new Date().toISOString(),
  );
  return trimmed;
}
