import { getDb } from '@/db/client';
import type { Category, CategoryType } from '@/types';
import { fromCents, toCents } from '@/utils/money';


const TYPE_COLORS: Record<CategoryType, string> = {
  needs: '#166534',
  wants: '#c2410c',
  culture: '#2563eb',
  unexpected: '#7c2d12',
};

function normalizeParentId(parentId: number | null | undefined): number | null {
  if (parentId == null || !Number.isFinite(parentId)) return null;
  return parentId;
}

/** Parents first, then their children (one level). */
export function sortCategoriesHierarchical(categories: Category[]): Category[] {
  const roots = categories
    .filter((item) => item.parent_id == null)
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  const childrenOf = new Map<number, Category[]>();
  for (const item of categories) {
    if (item.parent_id == null) continue;
    const list = childrenOf.get(item.parent_id) ?? [];
    list.push(item);
    childrenOf.set(item.parent_id, list);
  }
  for (const list of childrenOf.values()) {
    list.sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
  }

  const ordered: Category[] = [];
  const seen = new Set<number>();
  for (const root of roots) {
    ordered.push(root);
    seen.add(root.id);
    for (const child of childrenOf.get(root.id) ?? []) {
      ordered.push(child);
      seen.add(child.id);
    }
  }
  for (const item of categories) {
    if (!seen.has(item.id)) ordered.push(item);
  }
  return ordered;
}

export async function listCategories(): Promise<Category[]> {

  const db = await getDb();
  const rows = await db.getAllAsync<Category & { parent_id?: number | null }>(
    'SELECT * FROM categories ORDER BY sort_order ASC, name ASC',
  );
  return sortCategoriesHierarchical(
    rows.map((row) => ({
      ...row,
      parent_id: row.parent_id ?? null,
      budget_amount: fromCents(row.budget_amount),
    })),
  );
}


async function resolveType(
  db: Awaited<ReturnType<typeof getDb>>,
  type: CategoryType,
  parentId: number | null,
): Promise<CategoryType> {
  if (parentId == null) return type;
  const parent = await db.getFirstAsync<Category>(
    'SELECT * FROM categories WHERE id = ?',
    parentId,
  );
  if (!parent) throw new Error('Parent category not found');
  if (parent.parent_id != null) {
    throw new Error('Pick a top-level category as parent');
  }
  return parent.type;
}

export async function createCategory(input: {
  name: string;
  type: CategoryType;
  budgetAmount: number;
  parentId?: number | null;
}): Promise<number> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Category name is required');

  const parentId = normalizeParentId(input.parentId);
  const type = await resolveType(db, input.type, parentId);

  const maxSort = await db.getFirstAsync<{ m: number | null }>(
    'SELECT MAX(sort_order) as m FROM categories',
  );
  const sortOrder = (maxSort?.m ?? 0) + 1;

  const result = await db.runAsync(
    `INSERT INTO categories (name, type, budget_amount, color, sort_order, created_at, parent_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    name,
    type,
    toCents(input.budgetAmount),
    TYPE_COLORS[type],
    sortOrder,
    new Date().toISOString(),
    parentId,
  );


  return Number(result.lastInsertRowId);
}

export async function updateCategory(input: {
  id: number;
  name: string;
  type: CategoryType;
  budgetAmount: number;
  parentId?: number | null;
}): Promise<void> {
  const db = await getDb();
  const name = input.name.trim();
  if (!name) throw new Error('Category name is required');

  let parentId = normalizeParentId(input.parentId);
  if (parentId === input.id) {
    throw new Error('A category cannot be its own parent');
  }
  if (parentId != null) {
    const hasChildren = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM categories WHERE parent_id = ? LIMIT 1',
      input.id,
    );
    if (hasChildren) {
      throw new Error('Move or remove child categories before nesting this one');
    }
    const child = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM categories WHERE parent_id = ? AND id = ?',
      input.id,
      parentId,
    );
    if (child) throw new Error('Cannot nest under your own child');
  }


  const type = await resolveType(db, input.type, parentId);

  await db.runAsync(
    `UPDATE categories
     SET name = ?, type = ?, budget_amount = ?, color = ?, parent_id = ?
     WHERE id = ?`,
    name,
    type,
    toCents(input.budgetAmount),
    TYPE_COLORS[type],
    parentId,
    input.id,
  );


  // Keep children aligned with this category's type when it is a parent.
  await db.runAsync('UPDATE categories SET type = ?, color = ? WHERE parent_id = ?', type, TYPE_COLORS[type], input.id);
}

export async function updateCategoryBudget(id: number, budgetAmount: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE categories SET budget_amount = ? WHERE id = ?',
    toCents(budgetAmount),
    id,
  );
}


export async function deleteCategory(id: number): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE categories SET parent_id = NULL WHERE parent_id = ?', id);
    await db.runAsync('UPDATE transactions SET category_id = NULL WHERE category_id = ?', id);
    await db.runAsync('DELETE FROM categories WHERE id = ?', id);
  });
}
