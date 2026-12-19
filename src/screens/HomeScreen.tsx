import { EmptyState } from '@/components/EmptyState';
import { HomeLink } from '@/components/HomeLink';
import { MonthPager } from '@/components/MonthPager';
import { Screen } from '@/components/Screen';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { monthLabel } from '@/utils/dates';
import { formatMoney } from '@/utils/money';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addMonths } from 'date-fns';
import { Pressable, Text, View } from 'react-native';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    selectedMonth,
    setSelectedMonth,
    monthSpent,
    settings,
    transactions,
  } = useAppStore();

  const left = settings.monthlyIncome - monthSpent;
  const needsIncome = settings.monthlyIncome <= 0;

  const shiftMonth = (delta: number) => {
    void setSelectedMonth(addMonths(selectedMonth, delta));
  };

  return (
    <Screen
      title="Kakeibo"
      subtitle={monthLabel(selectedMonth)}
      right={<MonthPager onPrev={() => shiftMonth(-1)} onNext={() => shiftMonth(1)} />}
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
        {needsIncome ? (
          <Text className="mt-2 text-sm text-stone-400">Set your income to see what’s left.</Text>
        ) : (
          <Text
            className={`mt-2 text-sm ${left >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}
          >
            {left >= 0 ? 'Left this month: ' : 'Over by: '}
            {formatMoney(Math.abs(left), settings.currency)}
          </Text>
        )}
      </View>

      <HomeLink
        primary
        title="Add expense"
        subtitle="Write down what you spent"
        onPress={() => navigation.navigate('Add')}
      />

      <HomeLink
        title="See expenses"
        subtitle="List and edit this month’s spending"
        onPress={() => navigation.navigate('History')}
      />

      <HomeLink
        title="Budgets & income"
        subtitle="Set limits, categories, and backup"
        onPress={() => navigation.navigate('Budget')}
      />

      <HomeLink
        title="Month review"
        subtitle="See how Needs, Wants, and more compare"
        onPress={() => navigation.navigate('Review')}
      />

      {needsIncome ? (
        <Pressable
          onPress={() => navigation.navigate('Budget')}
          accessibilityRole="button"
          accessibilityLabel="Set monthly income"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-4"
        >
          <Text className="text-base font-semibold text-amber-950">Set monthly income</Text>
          <Text className="mt-1 text-sm text-amber-900">
            Open Budgets & income and enter how much you earn this month.
          </Text>
        </Pressable>
      ) : null}

      <Text className="text-base font-semibold text-stone-900">Latest expenses</Text>
      {transactions.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          message="Add your first expense to start tracking."
          actionLabel="Add expense"
          onAction={() => navigation.navigate('Add')}
        />
      ) : (
        transactions.slice(0, 5).map((item) => (
          <Pressable
            key={item.id}
            onPress={() => navigation.navigate('EditExpense', { transactionId: item.id })}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.category_name ?? 'expense'}`}
            className="flex-row items-center justify-between rounded-2xl bg-white px-4 py-3"
          >
            <View className="flex-1 pr-3">
              <Text className="text-base font-medium text-stone-900">
                {item.category_name ?? 'Uncategorized'}
              </Text>
              <Text className="text-xs text-stone-500">
                {item.date}
                {item.note ? ` · ${item.note}` : ''}
              </Text>
            </View>
            <Text className="text-base font-semibold text-stone-900">
              {formatMoney(item.amount, settings.currency)}
            </Text>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
