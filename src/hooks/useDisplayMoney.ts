import { useAppStore } from '@/store/useAppStore';
import { formatMoneyDisplay } from '@/utils/money';
import { formatPlannedPrice } from '@/utils/plannedPurchases';

export function useDisplayMoney() {
  const hidden = useAppStore((state) => state.settings.hideMoney);
  const currency = useAppStore((state) => state.settings.currency);

  return {
    hidden,
    currency,
    money: (amount: number) => formatMoneyDisplay(amount, currency, hidden),
    plannedPrice: (amount: number, amountMax: number) =>
      formatPlannedPrice(amount, amountMax, currency, hidden),
  };
}
