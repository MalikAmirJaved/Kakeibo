import type { TransactionWithCategory } from '@/types';

export function transferRouteLabel(item: TransactionWithCategory): string {
  const from = item.wallet_name ?? 'Wallet';
  const to = item.to_wallet_name ?? 'Wallet';
  return `${from} → ${to}`;
}

export function entryTitle(item: TransactionWithCategory): string {
  if (item.kind === 'income') return item.income_source || item.note || 'Income';
  if (item.kind === 'transfer') return transferRouteLabel(item);
  return item.category_name ?? 'Uncategorized';
}

export function entryKindLabel(item: TransactionWithCategory): string {
  if (item.kind === 'income') return 'Income';
  if (item.kind === 'transfer') return 'Transfer';
  return 'Expense';
}

/** Prefix for a list amount. Transfers are unsigned on the overall view. */
export function entryAmountPrefix(
  item: TransactionWithCategory,
  viewingWalletId?: number | null,
): string {
  if (item.kind === 'income') return '+';
  if (item.kind === 'expense') return '−';
  if (viewingWalletId == null) return '';
  if (Number(item.to_wallet_id) === Number(viewingWalletId)) return '+';
  if (Number(item.wallet_id) === Number(viewingWalletId)) return '−';
  return '';
}

export function entryAmountClass(
  item: TransactionWithCategory,
  viewingWalletId?: number | null,
): string {
  const prefix = entryAmountPrefix(item, viewingWalletId);
  if (prefix === '+') return 'text-emerald-700';
  return 'text-stone-900';
}
