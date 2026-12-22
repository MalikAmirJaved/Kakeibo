import { getDb } from '@/db/client';
import type { AppSettings } from '@/types';
import { fromCents, toCents } from '@/utils/money';

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));

  const selectedRaw = map.selected_wallet_id;
  const selectedWalletId =
    selectedRaw != null && Number.isFinite(Number(selectedRaw)) ? Number(selectedRaw) : null;

  return {
    currency: map.currency ?? 'PKR',
    monthlyIncome: fromCents(Number(map.monthly_income ?? '0') || 0),
    selectedWalletId,
    appLockEnabled: map.app_lock_enabled === '1',
    hideMoney: map.app_lock_enabled === '1' && map.hide_money === '1',
  };
}


export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    key,
    value,
  );
}

export async function setMonthlyIncome(amount: number): Promise<void> {
  await setSetting('monthly_income', String(toCents(amount)));
}

export async function setCurrency(currency: string): Promise<void> {
  await setSetting('currency', currency.trim().toUpperCase() || 'PKR');
}

export async function setAppLockEnabled(enabled: boolean): Promise<void> {
  await setSetting('app_lock_enabled', enabled ? '1' : '0');
  if (!enabled) {
    await setSetting('hide_money', '0');
  }
}

export async function setHideMoney(hidden: boolean): Promise<void> {
  await setSetting('hide_money', hidden ? '1' : '0');
}
