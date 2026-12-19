import { addMonths, endOfMonth, format, parseISO, startOfMonth } from 'date-fns';

export function toISODate(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function monthKey(date: Date = new Date()): string {
  return format(date, 'yyyy-MM');
}

export function monthLabel(date: Date = new Date()): string {
  return format(date, 'MMMM yyyy');
}

/** Months for the filter list: past → current → a few ahead. */
export function listMonthOptions(pastCount = 23, futureCount = 2): Date[] {
  const now = startOfMonth(new Date());
  const months: Date[] = [];
  for (let i = pastCount; i >= 1; i -= 1) {
    months.push(addMonths(now, -i));
  }
  months.push(now);
  for (let i = 1; i <= futureCount; i += 1) {
    months.push(addMonths(now, i));
  }
  return months;
}


export function monthRange(date: Date = new Date()): { start: string; end: string } {
  return {
    start: format(startOfMonth(date), 'yyyy-MM-dd'),
    end: format(endOfMonth(date), 'yyyy-MM-dd'),
  };
}

export function parseDate(value: string): Date {
  return parseISO(value);
}

/** Accepts YYYY-MM-DD and rejects nonsense calendar dates. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = parseISO(value);
  if (Number.isNaN(parsed.getTime())) return false;
  return format(parsed, 'yyyy-MM-dd') === value;
}

