import { endOfMonth, format, isValid, parse, parseISO, startOfMonth } from 'date-fns';

export function toISODate(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

/** Local date + time stored on every entry: `2026-12-21 14:30` */
export function toDateTime(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd HH:mm');
}

export function monthRange(date: Date = new Date()): { start: string; end: string } {
  return {
    start: `${format(startOfMonth(date), 'yyyy-MM-dd')} 00:00`,
    end: `${format(endOfMonth(date), 'yyyy-MM-dd')} 23:59`,
  };
}

/** Inclusive calendar dates → DB compare bounds (`YYYY-MM-DD HH:mm`). */
export function dateRangeBounds(fromDate: string, toDate: string): { start: string; end: string } {
  const from = fromDate <= toDate ? fromDate : toDate;
  const to = fromDate <= toDate ? toDate : fromDate;
  return {
    start: `${from} 00:00`,
    end: `${to} 23:59`,
  };
}

export function defaultMonthDateRange(date: Date = new Date()): { from: string; to: string } {
  return {
    from: format(startOfMonth(date), 'yyyy-MM-dd'),
    to: format(endOfMonth(date), 'yyyy-MM-dd'),
  };
}

export function formatDateLabel(value: string): string {
  const parsed = parseDate(value);
  if (!isValid(parsed)) return value;
  return format(parsed, 'd MMM yyyy');
}

export function parseDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) {
    return parse(value, 'yyyy-MM-dd HH:mm', new Date());
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    // Local calendar day (avoid parseISO UTC shifting the date).
    return parse(value, 'yyyy-MM-dd', new Date());
  }
  return parseISO(value);
}

/** Accepts `YYYY-MM-DD` (legacy) or `YYYY-MM-DD HH:mm`. */
export function isValidISODate(value: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = parseISO(value);
    if (!isValid(parsed)) return false;
    return format(parsed, 'yyyy-MM-dd') === value;
  }
  return isValidDateTime(value);
}

export function isValidDateTime(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value)) return false;
  const parsed = parse(value, 'yyyy-MM-dd HH:mm', new Date());
  if (!isValid(parsed)) return false;
  return format(parsed, 'yyyy-MM-dd HH:mm') === value;
}

/** Ensure stored values always include a time. */
export function normalizeDateTime(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return `${trimmed} 00:00`;
  return trimmed;
}

/** Friendly list label, e.g. `21 Dec · 2:30 PM`. */
export function formatEntryWhen(value: string): string {
  const parsed = parseDate(value);
  if (!isValid(parsed)) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return format(parsed, 'd MMM yyyy');
  }
  return format(parsed, 'd MMM yyyy · h:mm a');
}
