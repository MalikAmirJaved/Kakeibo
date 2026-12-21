import type { Category } from '@/types';

export function categoryDisplayName(
  category: Category,
  categories: Category[],
): string {
  if (category.parent_id == null) return category.name;
  const parent = categories.find((item) => item.id === category.parent_id);
  return parent ? `${parent.name} › ${category.name}` : category.name;
}

/** Top-level categories only (valid parents). */
export function parentCategoryOptions(
  categories: Category[],
  excludeId?: number | null,
): Category[] {
  return categories.filter(
    (item) => item.parent_id == null && item.id !== excludeId,
  );
}
