import type { PlannedPurchase, PlannedPurchaseStatus } from '@/types';
import { formatMoney, HIDDEN_MONEY } from '@/utils/money';

export const PLANNED_PURCHASE_STATUSES: {
  id: PlannedPurchaseStatus;
  label: string;
}[] = [
  { id: 'planned', label: 'Planned' },
  { id: 'bought', label: 'Bought' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function normalizePlannedPurchaseStatus(value: unknown): PlannedPurchaseStatus {
  if (value === 'bought' || value === 'cancelled') return value;
  return 'planned';
}

export function plannedPurchaseStatusLabel(status: PlannedPurchaseStatus): string {
  return PLANNED_PURCHASE_STATUSES.find((item) => item.id === status)?.label ?? 'Planned';
}

export function formatPlannedPrice(
  amount: number,
  amountMax: number,
  currency: string,
  hidden = false,
): string {
  if (hidden) return HIDDEN_MONEY;
  const low = Math.min(amount, amountMax);
  const high = Math.max(amount, amountMax);
  if (low === high) return formatMoney(low, currency);
  return `${formatMoney(low, currency)} – ${formatMoney(high, currency)}`;
}

export function plannedPriceTotals(items: PlannedPurchase[]): { min: number; max: number } {
  return items.reduce(
    (sum, item) => ({
      min: sum.min + Math.min(item.amount, item.amount_max),
      max: sum.max + Math.max(item.amount, item.amount_max),
    }),
    { min: 0, max: 0 },
  );
}
