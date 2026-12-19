import { EmptyState } from '@/components/EmptyState';
import { HomeLink } from '@/components/HomeLink';
import { MonthFilter } from '@/components/MonthFilter';
import { Screen } from '@/components/Screen';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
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
      subtitle="Money in and out this month"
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
      <View className="rounded-2xl bg-stone-900 px-4 py-5">
        <Text className="text-sm text-stone-300">You spent</Text>
        <Text className="mt-1 text-3xl font-bold text-white">
          {formatMoney(monthSpent, settings.currency)}
        </Text>
        <Text className="mt-3 text-sm text-stone-300">
          Income {formatMoney(monthIncome, settings.currency)}
        </Text>
        {needsIncome ? (
          <Text className="mt-2 text-sm text-stone-400">
            Add income to see how much you have left.
          </Text>
        ) : (
          <Text className={`mt-2 text-sm ${left >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {left >= 0 ? 'Left this month: ' : 'Over by: '}
            {formatMoney(Math.abs(left), settings.currency)}
          </Text>
        )}
      </View>

      <HomeLink
        title="Add income"
        subtitle="Log salary, freelance, gifts, and more"
        onPress={() => navigation.navigate('AddIncome')}
      />

      <HomeLink
        title="See money log"
        subtitle="All income and expenses this month"
        onPress={() => navigation.navigate('History')}
      />

      <HomeLink
        title="Budgets"
        subtitle="Category limits, currency, and backup"
        onPress={() => navigation.navigate('Budget')}
      />

      <HomeLink
        title="Month review"
        subtitle="See how Needs, Wants, and more compare"
        onPress={() => navigation.navigate('Review')}
      />

      {needsIncome ? (
        <Pressable
          onPress={() => navigation.navigate('AddIncome')}
          accessibilityRole="button"
          accessibilityLabel="Add income"
          className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-4"
        >
          <Text className="text-base font-semibold text-emerald-950">Add this month’s income</Text>
          <Text className="mt-1 text-sm text-emerald-900">
            Record what you earned, just like you record expenses.
          </Text>
        </Pressable>
      ) : null}

      <Text className="text-base font-semibold text-stone-900">Latest</Text>
      {latest.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          message="Add income or tap + to add an expense."
          actionLabel="Add income"
          onAction={() => navigation.navigate('AddIncome')}
        />
      ) : (
        latest.map((item) => {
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
              className="flex-row items-center justify-between rounded-2xl bg-white px-4 py-3"
            >
              <View className="flex-1 pr-3">
                <Text className="text-base font-medium text-stone-900">
                  {isIncome ? item.note || 'Income' : item.category_name ?? 'Uncategorized'}
                </Text>
                <Text className="text-xs text-stone-500">
                  {isIncome ? 'Income' : 'Expense'} · {item.date}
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
        })
      )}
    </Screen>
  );
}
