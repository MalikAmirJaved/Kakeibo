import type { TransactionWithCategory, Wallet } from '@/types';

/** Extra wallets only — Main is overall truth, not a transfer pocket. */
export function extraWallets(wallets: Wallet[]): Wallet[] {
  return wallets.filter((wallet) => Number(wallet.is_main) !== 1);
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
