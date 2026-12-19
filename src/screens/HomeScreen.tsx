import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import { monthLabel } from '@/utils/dates';
import { formatMoney } from '@/utils/money';
import { Text, View } from 'react-native';

export function HomeScreen() {
  const { selectedMonth, categories, spentByCategory, monthSpent, settings, transactions } =
    useAppStore();

  const totalBudget = categories.reduce((sum, item) => sum + item.budget_amount, 0);
  const remaining = settings.monthlyIncome - monthSpent;
  const budgetLeft = totalBudget - monthSpent;

  return (
    <Screen title="Home" subtitle={monthLabel(selectedMonth)}>
      <View className="gap-3 rounded-2xl bg-stone-900 px-4 py-4">
        <Text className="text-sm text-stone-300">Spent this month</Text>
        <Text className="text-3xl font-bold text-white">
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
        <EmptyState title="No expenses yet" message="Tap Add to log your first expense." />
      ) : (
        transactions.slice(0, 5).map((item) => (
          <View key={item.id} className="flex-row items-center justify-between rounded-2xl bg-white px-4 py-3">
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
