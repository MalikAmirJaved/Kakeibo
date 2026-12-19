import { getDb } from '@/db/client';
import type { Category } from '@/types';

export async function listCategories(): Promise<Category[]> {
  const db = await getDb();
  return db.getAllAsync<Category>(
    'SELECT * FROM categories ORDER BY sort_order ASC, name ASC',
  );
}

export async function updateCategoryBudget(id: number, budgetAmount: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE categories SET budget_amount = ? WHERE id = ?', budgetAmount, id);
}
