import { EmptyState } from '@/components/EmptyState';
import { HideMoneyButton } from '@/components/HideMoneyButton';
import { HomeTile } from '@/components/HomeTile';
import { Screen } from '@/components/Screen';
import { chipClassName } from '@/components/formStyles';
import { useDisplayMoney } from '@/hooks/useDisplayMoney';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { formatEntryWhen } from '@/utils/dates';
import {
  entryAmountClass,
  entryAmountPrefix,
  entryKindLabel,
  entryTitle,
} from '@/utils/entries';
import { summarizeMonthForWallet, transactionTouchesWallet } from '@/utils/wallets';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, Text, View } from 'react-native';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    transactions,
    wallets,
    selectedWalletId,
    setSelectedWalletId,
  } = useAppStore();
  const { hidden, money } = useDisplayMoney();

  const mainWallet =
    wallets.find((w) => Number(w.is_main) === 1) ??
    wallets.find((w) => w.parent_id == null) ??
    null;
  // Main = overall (all wallets); other wallets = that wallet only. Home shows last 10.
  const viewingMain =
    mainWallet != null &&
    (selectedWalletId == null || Number(selectedWalletId) === Number(mainWallet.id));
  const viewingWalletId = viewingMain ? null : selectedWalletId;
  const scoped = viewingMain
    ? transactions
    : transactions.filter((item) => transactionTouchesWallet(item, Number(selectedWalletId)));
  const { income: monthIncome, spent: monthSpent, transferIn, transferOut, left } =
    summarizeMonthForWallet(transactions, viewingWalletId);
  const needsIncome = monthIncome <= 0;
  const showSpentOnly = needsIncome && transferIn === 0 && transferOut === 0;
  const latest = scoped.slice(0, 10);
  const hasMore = scoped.length > 10;


  return (
    <Screen
      title="Kakeibo"
      subtitle="This month at a glance"
      showHideMoney={false}
      floatingAction={
        <Pressable
          onPress={() => navigation.navigate('Add')}
          accessibilityRole="button"
          accessibilityLabel="Add expense"
          className="h-16 w-16 items-center justify-center rounded-full bg-stone-900 active:bg-stone-800"
          style={{
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
          }}
        >
          <Text className="text-3xl font-light leading-none text-white">+</Text>
        </Pressable>
      }
    >
      {wallets.length > 0 ? (
        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Wallet</Text>
          <View className="flex-row flex-wrap gap-2">
            {wallets.map((wallet) => {
              const selected = Number(wallet.id) === Number(selectedWalletId);
              const isMain = Number(wallet.is_main) === 1;
              return (
                <Pressable
                  key={wallet.id}
                  onPress={() => void setSelectedWalletId(wallet.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={isMain ? `${wallet.name}, all wallets` : wallet.name}
                  className={chipClassName(selected, false)}
                >
                  <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                    {isMain ? `${wallet.name} · all` : wallet.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <View className="overflow-hidden rounded-3xl bg-stone-900">
        <View className="px-5 pb-4 pt-5">
          <View className="flex-row items-start justify-between gap-3">
            <Text className="flex-1 text-xs font-medium uppercase tracking-wide text-stone-400">
              {viewingMain ? 'Balance · all wallets' : `Balance · ${wallets.find((w) => Number(w.id) === Number(selectedWalletId))?.name ?? 'wallet'}`}
            </Text>
            <HideMoneyButton light />
          </View>

          {showSpentOnly ? (
            <>
              <Text className="mt-2 text-3xl font-bold text-white">
                {money(monthSpent)}
              </Text>
              <Text className="mt-1 text-sm text-stone-400">Spent so far · add income to compare</Text>
            </>
          ) : (
            <>
              <Text
                className={`mt-2 text-3xl font-bold ${hidden || left >= 0 ? 'text-white' : 'text-rose-300'}`}
              >
                {money(left)}
              </Text>
              <Text className="mt-1 text-sm text-stone-400">
                {hidden ? 'Money is hidden' : left >= 0 ? 'Left after spending' : 'Overspent this month'}
              </Text>
            </>
          )}
        </View>

        <View className="flex-row border-t border-stone-800">
          <View className="flex-1 border-r border-stone-800 px-5 py-3.5">
            <Text className="text-xs text-stone-400">Income</Text>
            <Text className="mt-1 text-base font-semibold text-emerald-300">
              {money(monthIncome)}
            </Text>
          </View>
          <View className="flex-1 px-5 py-3.5">
            <Text className="text-xs text-stone-400">Spent</Text>
            <Text className="mt-1 text-base font-semibold text-white">
              {money(monthSpent)}
            </Text>
          </View>
        </View>
      </View>

      <View className="gap-3">
        <View className="flex-row gap-3">
          <HomeTile
            title="Add income"
            subtitle="Salary, gifts, and more"
            icon="trending-up-outline"
            accent="income"
            onPress={() => navigation.navigate('Add', { tab: 'income' })}
          />
          <HomeTile
            title="Money log"
            subtitle="Income, expenses, transfers"
            icon="list-outline"
            onPress={() => navigation.navigate('History')}
          />
        </View>
        <View className="flex-row gap-3">
          <HomeTile
            title="Budgets"
            subtitle="Limits and currency"
            icon="wallet-outline"
            onPress={() => navigation.navigate('Budget')}
          />
          <HomeTile
            title="Month review"
            subtitle="Needs, wants, and more"
            icon="pie-chart-outline"
            onPress={() => navigation.navigate('Review')}
          />
        </View>
        <View className="flex-row gap-3">
          <HomeTile
            title="Planned purchases"
            subtitle="Things you plan to buy"
            icon="cart-outline"
            onPress={() => navigation.navigate('PlannedPurchases')}
          />
        </View>
      </View>

      {needsIncome ? (
        <Pressable
          onPress={() => navigation.navigate('Add', { tab: 'income' })}
          accessibilityRole="button"
          accessibilityLabel="Add income"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4"
        >
          <Text className="text-base font-semibold text-emerald-950">Log this month’s income</Text>
          <Text className="mt-1 text-sm leading-5 text-emerald-900">
            Record what you earned so your balance is accurate.
          </Text>
        </Pressable>
      ) : null}

      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-base font-semibold text-stone-900">
            {viewingMain ? 'Recent activity · all' : 'Recent activity'}
          </Text>
          {latest.length > 0 ? (
            <Pressable
              onPress={() => navigation.navigate('History')}
              accessibilityRole="button"
              accessibilityLabel="See all in money log"
            >
              <Text className="text-sm font-medium text-stone-500">See all</Text>
            </Pressable>
          ) : null}
        </View>

        {latest.length === 0 ? (
          <EmptyState
            title="Nothing logged yet"
            message="Add income or tap + for an expense."
            actionLabel="Add income"
            onAction={() => navigation.navigate('Add', { tab: 'income' })}
          />
        ) : (
          <View className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            {latest.map((item, index) => {
              const viewingWalletId = viewingMain ? null : selectedWalletId;
              const editRoute =
                item.kind === 'income'
                  ? 'EditIncome'
                  : item.kind === 'transfer'
                    ? 'EditTransfer'
                    : 'EditExpense';
              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    navigation.navigate(editRoute, {
                      transactionId: item.id,
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${entryTitle(item)}`}
                  className={`flex-row items-center justify-between px-4 py-3.5 active:bg-stone-50 ${
                    index > 0 ? 'border-t border-stone-100' : ''
                  }`}
                >
                  <View className="flex-1 pr-3">
                    <Text className="text-base font-medium text-stone-900">
                      {entryTitle(item)}
                    </Text>
                    <Text className="mt-0.5 text-xs text-stone-500">
                      {entryKindLabel(item)}
                      {item.kind !== 'transfer' && item.wallet_name ? ` · ${item.wallet_name}` : ''} · {formatEntryWhen(item.date)}
                      {item.note ? ` · ${item.note}` : ''}
                    </Text>
                  </View>
                  <Text
                    className={`text-base font-semibold ${entryAmountClass(item, viewingWalletId)}`}
                  >
                    {hidden ? '' : entryAmountPrefix(item, viewingWalletId)}
                    {money(item.amount)}
                  </Text>
                </Pressable>
              );
            })}
            {hasMore ? (
              <Pressable
                onPress={() => navigation.navigate('History')}
                accessibilityRole="button"
                accessibilityLabel="See all records in money log"
                className="border-t border-stone-100 px-4 py-3.5 active:bg-stone-50"
              >
                <Text className="text-center text-sm text-stone-500">
                  Showing last 10 records · tap for more
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </View>
    </Screen>
  );
}
