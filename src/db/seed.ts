import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { getDb } from '@/db/client';

export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM categories');
  if ((row?.count ?? 0) > 0) return;

  const now = new Date().toISOString();
  for (const category of DEFAULT_CATEGORIES) {
    await db.runAsync(
      `INSERT INTO categories (name, type, budget_amount, color, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      category.name,
      category.type,
      category.budget_amount,
      category.color,
      category.sort_order,
      now,
    );
  }

  await db.runAsync(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('currency', ?), ('monthly_income', ?)`,
    'PKR',
    '80000',
  );
}
