import { DEFAULT_CATEGORIES } from '@/constants/categories';
import { getDb } from '@/db/client';

/** Ensure default categories and settings exist in SQLite (insert missing only). */
export async function seedIfEmpty(): Promise<void> {
  const db = await getDb();
  const existing = await db.getAllAsync<{ name: string }>('SELECT name FROM categories');
  const names = new Set(existing.map((row) => row.name.trim().toLowerCase()));
  const now = new Date().toISOString();

  for (const category of DEFAULT_CATEGORIES) {
    if (names.has(category.name.trim().toLowerCase())) continue;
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
