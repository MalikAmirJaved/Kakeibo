import { isValidDateTime, normalizeDateTime } from '@/utils/dates';

function hasAtMostTwoDecimals(value: string): boolean {
  return /^\d+(\.\d{1,2})?$/.test(value) || /^\.\d{1,2}$/.test(value);
}

export function validateAmount(value: string): true | string {
  const trimmed = value.trim();
  if (!trimmed) return 'Amount is required';
  if (!hasAtMostTwoDecimals(trimmed)) {
    return 'Use up to 2 decimal places';
  }
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'Enter an amount greater than zero';
  }
  return true;
}


export function validateDateTime(value: string): true | string {
  const date = normalizeDateTime(value.trim());
  if (!isValidDateTime(date)) return 'Pick a valid date and time';
  return true;
}

export function validateRequired(value: string, label = 'This field'): true | string {
  if (!value.trim()) return `${label} is required`;
  return true;
}

export function validateCurrencyCode(value: string): true | string {
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) return 'Use a 3-letter code like PKR';
  return true;
}

export function validateNonNegativeNumber(value: string, label = 'Value'): true | string {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required`;
  if (!hasAtMostTwoDecimals(trimmed)) {
    return 'Use up to 2 decimal places';
  }
  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount < 0) {
    return `Enter a ${label.toLowerCase()} of 0 or more`;
  }
  return true;
}

