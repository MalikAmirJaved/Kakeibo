/** Keep only digits and at most one `.` with up to 2 decimal places. */
export function sanitizeMoneyInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const match = cleaned.match(/^(\d*)(\.?)(\d{0,2})/);
  if (!match) return '';
  const [, intPart = '', dot = '', decimals = ''] = match;
  return `${intPart}${dot}${decimals}`;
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

