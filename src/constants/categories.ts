import type { CategoryType } from '@/types';

export const CATEGORY_TYPE_LABELS: Record<CategoryType, string> = {
  needs: 'Needs',
  wants: 'Wants',
  culture: 'Culture',
  unexpected: 'Unexpected',
};

/** Short plain-language hints for the type picker. */
export const CATEGORY_TYPE_HINTS: Record<CategoryType, string> = {
  needs: 'Must-haves like food, rent, bills',
  wants: 'Nice-to-haves like eating out',
  culture: 'Learning, books, hobbies',
  unexpected: 'Surprises and emergencies',
};


export const DEFAULT_CATEGORIES: Array<{
  name: string;
  type: CategoryType;
  budget_amount: number;
  color: string;
  sort_order: number;
}> = [
  { name: 'Food & groceries', type: 'needs', budget_amount: 15000, color: '#166534', sort_order: 1 },
  { name: 'Housing', type: 'needs', budget_amount: 30000, color: '#14532d', sort_order: 2 },
  { name: 'Transport', type: 'needs', budget_amount: 8000, color: '#15803d', sort_order: 3 },
  { name: 'Dining out', type: 'wants', budget_amount: 5000, color: '#9a3412', sort_order: 4 },
  { name: 'Shopping', type: 'wants', budget_amount: 4000, color: '#c2410c', sort_order: 5 },
  { name: 'Books & learning', type: 'culture', budget_amount: 3000, color: '#1d4ed8', sort_order: 6 },
  { name: 'Hobbies', type: 'culture', budget_amount: 2000, color: '#2563eb', sort_order: 7 },
  { name: 'Emergency', type: 'unexpected', budget_amount: 5000, color: '#7c2d12', sort_order: 8 },
];
