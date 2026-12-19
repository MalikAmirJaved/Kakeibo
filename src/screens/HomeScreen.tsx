import { EmptyState } from '@/components/EmptyState';
import { MonthPager } from '@/components/MonthPager';
import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import type { RootTabParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { monthLabel } from '@/utils/dates';
import { formatMoney } from '@/utils/money';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { addMonths } from 'date-fns';
import { Pressable, Text, View } from 'react-native';

export function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList, 'Home'>>();
  const {
    selectedMonth,
    setSelectedMonth,
    categories,
    spentByCategory,
    monthSpent,
    settings,
    transactions,
  } = useAppStore();

  const totalBudget = categories.reduce((sum, item) => sum + item.budget_amount, 0);
  const remaining = settings.monthlyIncome - monthSpent;
  const budgetLeft = totalBudget - monthSpent;
  const needsIncome = settings.monthlyIncome <= 0;

  const shiftMonth = (delta: number) => {
    void setSelectedMonth(addMonths(selectedMonth, delta));
  };

  return (
    <Screen
      title="Home"
      subtitle={monthLabel(selectedMonth)}
      right={<MonthPager onPrev={() => shiftMonth(-1)} onNext={() => shiftMonth(1)} />}
    >
      {needsIncome ? (
        <Pressable
          onPress={() => navigation.navigate('Budget')}
          accessibilityRole="button"
          accessibilityLabel="Set monthly income in Budget"
          className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-4"
        >
          <Text className="text-base font-semibold text-amber-950">Set your monthly income</Text>
          <Text className="mt-1 text-sm text-amber-900">
            Open Budget to add income so Home can show what’s left.
          </Text>
        </Pressable>
      ) : null}

      <View className="gap-3 rounded-2xl bg-stone-900 px-4 py-4">
        <Text className="text-sm text-stone-300">Spent this month</Text>
        <Text
          className="text-3xl font-bold text-white"
          accessibilityRole="text"
          accessibilityLabel={`Spent ${formatMoney(monthSpent, settings.currency)} this month`}
        >
          {formatMoney(monthSpent, settings.currency)}
        </Text>
        <View className="mt-1 flex-row flex-wrap gap-x-4 gap-y-1">
          <Text className="text-sm text-stone-300">
            Income {formatMoney(settings.monthlyIncome, settings.currency)}
          </Text>
          <Text className={`text-sm ${remaining >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            Left {formatMoney(remaining, settings.currency)}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3">
        <View className="flex-1 rounded-2xl bg-white px-3 py-3">
          <Text className="text-xs text-stone-500">Total budget</Text>
          <Text className="mt-1 text-lg font-semibold text-stone-900">
            {formatMoney(totalBudget, settings.currency)}
          </Text>
        </View>
        <View className="flex-1 rounded-2xl bg-white px-3 py-3">
          <Text className="text-xs text-stone-500">Budget left</Text>
          <Text
            className={`mt-1 text-lg font-semibold ${budgetLeft >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}
          >
            {formatMoney(budgetLeft, settings.currency)}
          </Text>
        </View>
      </View>

      <Text className="text-base font-semibold text-stone-900">Categories</Text>
      {categories.length === 0 ? (
        <EmptyState title="No categories" message="Open Budget to set your monthly limits." />
      ) : (
        categories.map((category) => {
          const spent = spentByCategory[category.id] ?? 0;
          const over = spent > category.budget_amount && category.budget_amount > 0;
          return (
            <View key={category.id} className="rounded-2xl bg-white px-4 py-3">
              <View className="flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-stone-900">{category.name}</Text>
                  <Text className="text-xs text-stone-500">
                    {CATEGORY_TYPE_LABELS[category.type]}
                  </Text>
                </View>
                <Text className={`text-sm font-medium ${over ? 'text-rose-700' : 'text-stone-700'}`}>
                  {formatMoney(spent, settings.currency)} /{' '}
                  {formatMoney(category.budget_amount, settings.currency)}
                </Text>
              </View>
            </View>
          );
        })
      )}

      <Text className="text-base font-semibold text-stone-900">Recent</Text>
      {transactions.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          message="Tap Add to log your first expense."
          actionLabel="Add expense"
          onAction={() => navigation.navigate('Add')}
        />
      ) : (
        transactions.slice(0, 5).map((item) => (
          <View
            key={item.id}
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
          </View>
        ))
      )}
    </Screen>
  );
}
