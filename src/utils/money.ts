/** Keep only digits and at most one `.` with up to 2 decimal places. */
export function sanitizeMoneyInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const match = cleaned.match(/^(\d*)(\.?)(\d{0,2})/);
  if (!match) return '';
  const [, intPart = '', dot = '', decimals = ''] = match;
  return `${intPart}${dot}${decimals}`;
}

/** Major units (e.g. 12.25 PKR) → integer minor units (1225). */
export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

/** Integer minor units (1225) → major units (12.25). */
export function fromCents(cents: number): number {
  if (!Number.isFinite(cents)) return 0;
  return cents / 100;
}

export const HIDDEN_MONEY = '••••••';

export function formatMoneyDisplay(
  amount: number,
  currency = 'PKR',
  hidden = false,
): string {
  if (hidden) return HIDDEN_MONEY;
  return formatMoney(amount, currency);
}

export function formatMoney(amount: number, currency = 'PKR'): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    const rounded = Math.round(amount * 100) / 100;
    return `${currency} ${rounded.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  }
}
