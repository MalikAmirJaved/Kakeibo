import type { TransactionWithCategory, Wallet } from '@/types';

/** Extra wallets only — Main is overall truth, not a transfer pocket. */
export function extraWallets(wallets: Wallet[]): Wallet[] {
  return wallets.filter((wallet) => Number(wallet.is_main) !== 1);
}

/** Next wallet in list order, wrapping around, skipping `excludeId`. */
export function nextOtherWalletId(
  wallets: Wallet[],
  currentId: number | null,
  excludeId: number,
): number | null {
  if (wallets.length === 0) return null;
  const start = currentId == null ? -1 : wallets.findIndex((wallet) => wallet.id === currentId);
  for (let step = 1; step <= wallets.length; step += 1) {
    const wallet = wallets[(start + step + wallets.length) % wallets.length];
    if (wallet && wallet.id !== excludeId) return wallet.id;
  }
  return null;
}

/** Extra wallets for logging; keep Main only when editing an older Main entry. */
export function walletsForEntry(wallets: Wallet[], currentWalletId?: number | null): Wallet[] {
  const extras = extraWallets(wallets);
  if (currentWalletId == null) return extras;
  const current = wallets.find((wallet) => Number(wallet.id) === Number(currentWalletId));
  if (current && Number(current.is_main) === 1) return [current, ...extras];
  return extras;
}

export function summarizeMonthForWallet(
  transactions: TransactionWithCategory[],
  walletId: number | null,
): { income: number; spent: number; transferIn: number; transferOut: number; left: number } {
  let income = 0;
  let spent = 0;
  let transferIn = 0;
  let transferOut = 0;

  for (const item of transactions) {
    if (walletId != null && !transactionTouchesWallet(item, walletId)) continue;

    if (item.kind === 'income') {
      if (walletId == null || Number(item.wallet_id) === Number(walletId)) income += item.amount;
      continue;
    }
    if (item.kind === 'expense') {
      if (walletId == null || Number(item.wallet_id) === Number(walletId)) spent += item.amount;
      continue;
    }
    if (item.kind === 'transfer' && walletId != null) {
      if (Number(item.to_wallet_id) === Number(walletId)) transferIn += item.amount;
      else if (Number(item.wallet_id) === Number(walletId)) transferOut += item.amount;
    }
  }

  return {
    income,
    spent,
    transferIn,
    transferOut,
    left: income - spent + transferIn - transferOut,
  };
}

export function isExtraWallet(wallet: Wallet | undefined | null): boolean {
  return wallet != null && Number(wallet.is_main) !== 1;
}

export function transactionTouchesWallet(
  item: Pick<TransactionWithCategory, 'kind' | 'wallet_id' | 'to_wallet_id'>,
  walletId: number,
): boolean {
  if (Number(item.wallet_id) === Number(walletId)) return true;
  return item.kind === 'transfer' && Number(item.to_wallet_id) === Number(walletId);
}
