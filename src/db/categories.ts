import { getDb } from '@/db/client';
import type { Category, CategoryType } from '@/types';

const TYPE_COLORS: Record<CategoryType, string> = {
  needs: '#166534',
  wants: '#c2410c',
  culture: '#2563eb',
  unexpected: '#7c2d12',
};

export async function listCategories(): Promise<Category[]> {
  const db = await getDb();
  return db.getAllAsync<Category>(
    'SELECT * FROM categories ORDER BY sort_order ASC, name ASC',
  );
}

export async function createCategory(input: {
  name: string;
  type: CategoryType;
  budgetAmount: number;
}): Promise<number> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Category name is required');

  const maxSort = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sort_order) as m FROM categories',
  );
  const sortOrder = (maxSort?.m ?? 0) + 1;

  const result = await db.runAsync(
    `INSERT INTO categories (name, type, budget_amount, color, sort_order, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    name,
    input.type,
    input.budgetAmount,
    TYPE_COLORS[input.type],
    sortOrder,
    new Date().toISOString(),
  );

  return Number(result.lastInsertRowId);
}

export async function updateCategory(input: {
  id: number;
  name: string;
  type: CategoryType;
  budgetAmount: number;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Category name is required');

  await db.runAsync(
    `UPDATE categories
     SET name = ?, type = ?, budget_amount = ?, color = ?
     WHERE id = ?`,
    name,
    input.type,
    input.budgetAmount,
    TYPE_COLORS[input.type],
    input.id,
  );
}

export async function updateCategoryBudget(id: number, budgetAmount: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE categories SET budget_amount = ? WHERE id = ?', budgetAmount, id);
}

export async function deleteCategory(id: number): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE transactions SET category_id = NULL WHERE category_id = ?', id);
    await db.runAsync('DELETE FROM categories WHERE id = ?', id);
  });
}
