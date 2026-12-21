import { EmptyState } from '@/components/EmptyState';
import { HomeTile } from '@/components/HomeTile';
import { MonthFilter } from '@/components/MonthFilter';
import { Screen } from '@/components/Screen';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { formatEntryWhen } from '@/utils/dates';
import { formatMoney } from '@/utils/money';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, Text, View } from 'react-native';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    selectedMonth,
    setSelectedMonth,
    monthSpent,
    monthIncome,
    settings,
    transactions,
  } = useAppStore();

  const left = monthIncome - monthSpent;
  const needsIncome = monthIncome <= 0;
  const latest = transactions.slice(0, 5);

  return (
    <Screen
      title="Kakeibo"
      subtitle="This month at a glance"
      right={
        <MonthFilter
          value={selectedMonth}
          onChange={(month) => {
            void setSelectedMonth(month);
          }}
        />
      }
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
      <View className="overflow-hidden rounded-3xl bg-stone-900">
        <View className="px-5 pb-4 pt-5">
          <Text className="text-xs font-medium uppercase tracking-wide text-stone-400">
            Balance
          </Text>
          {needsIncome ? (
            <>
              <Text className="mt-2 text-3xl font-bold text-white">
                {formatMoney(monthSpent, settings.currency)}
              </Text>
              <Text className="mt-1 text-sm text-stone-400">Spent so far · add income to compare</Text>
            </>
          ) : (
            <>
              <Text
                className={`mt-2 text-3xl font-bold ${left >= 0 ? 'text-white' : 'text-rose-300'}`}
              >
                {formatMoney(left, settings.currency)}
              </Text>
              <Text className="mt-1 text-sm text-stone-400">
                {left >= 0 ? 'Left after spending' : 'Overspent this month'}
              </Text>
            </>
          )}
        </View>

        <View className="flex-row border-t border-stone-800">
          <View className="flex-1 border-r border-stone-800 px-5 py-3.5">
            <Text className="text-xs text-stone-400">Income</Text>
            <Text className="mt-1 text-base font-semibold text-emerald-300">
              {formatMoney(monthIncome, settings.currency)}
            </Text>
          </View>
          <View className="flex-1 px-5 py-3.5">
            <Text className="text-xs text-stone-400">Spent</Text>
            <Text className="mt-1 text-base font-semibold text-white">
              {formatMoney(monthSpent, settings.currency)}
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
            subtitle="Income and expenses"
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
          <Text className="text-base font-semibold text-stone-900">Recent activity</Text>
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
              const isIncome = item.kind === 'income';
              return (
                <Pressable
                  key={item.id}
                  onPress={() =>
                    navigation.navigate(isIncome ? 'EditIncome' : 'EditExpense', {
                      transactionId: item.id,
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${isIncome ? 'income' : item.category_name ?? 'expense'}`}
                  className={`flex-row items-center justify-between px-4 py-3.5 active:bg-stone-50 ${
                    index > 0 ? 'border-t border-stone-100' : ''
                  }`}
                >
                  <View className="flex-1 pr-3">
                    <Text className="text-base font-medium text-stone-900">
                      {isIncome ? item.note || 'Income' : item.category_name ?? 'Uncategorized'}
                    </Text>
                    <Text className="mt-0.5 text-xs text-stone-500">
                      {isIncome ? 'Income' : 'Expense'} · {formatEntryWhen(item.date)}
                      {!isIncome && item.note ? ` · ${item.note}` : ''}
                    </Text>

                  </View>
                  <Text
                    className={`text-base font-semibold ${isIncome ? 'text-emerald-700' : 'text-stone-900'}`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatMoney(item.amount, settings.currency)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </Screen>
  );
}
