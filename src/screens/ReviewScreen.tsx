import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import type { CategoryType } from '@/types';
import { monthLabel } from '@/utils/dates';
import { formatMoney } from '@/utils/money';
import { addMonths } from 'date-fns';
import { Pressable, Text, View } from 'react-native';

const TYPE_ORDER: CategoryType[] = ['needs', 'wants', 'culture', 'unexpected'];

export function ReviewScreen() {
  const {
    selectedMonth,
    setSelectedMonth,
    categories,
    spentByCategory,
    monthSpent,
    settings,
    transactions,
  } = useAppStore();

  const shiftMonth = async (delta: number) => {
    await setSelectedMonth(addMonths(selectedMonth, delta));
  };

  const byType = TYPE_ORDER.map((type) => {
    const typeCategories = categories.filter((c) => c.type === type);
    const budget = typeCategories.reduce((sum, c) => sum + c.budget_amount, 0);
    const spent = typeCategories.reduce((sum, c) => sum + (spentByCategory[c.id] ?? 0), 0);
    return { type, budget, spent, count: typeCategories.length };
  });

  const income = settings.monthlyIncome;
  const leftover = income - monthSpent;
  const savingsRate = income > 0 ? Math.round((leftover / income) * 100) : 0;

  return (
    <Screen
      title="Review"
      subtitle={monthLabel(selectedMonth)}
      right={
        <View className="flex-row gap-2">
          <Pressable onPress={() => void shiftMonth(-1)} className="rounded-lg bg-white px-3 py-2">
            <Text className="text-sm font-medium text-stone-800">Prev</Text>
          </Pressable>
          <Pressable onPress={() => void shiftMonth(1)} className="rounded-lg bg-white px-3 py-2">
            <Text className="text-sm font-medium text-stone-800">Next</Text>
          </Pressable>
        </View>
      }
    >
      <View className="gap-2 rounded-2xl bg-stone-900 px-4 py-4">
        <Text className="text-sm text-stone-300">Month snapshot</Text>
        <Text className="text-3xl font-bold text-white">
          {formatMoney(monthSpent, settings.currency)} spent
        </Text>
        <Text className="text-sm text-stone-300">
          Income {formatMoney(income, settings.currency)} ·{' '}
          <Text className={leftover >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
            {formatMoney(leftover, settings.currency)} left
          </Text>
        </Text>
        <Text className="text-sm text-stone-400">
          {transactions.length} expense{transactions.length === 1 ? '' : 's'} · savings rate{' '}
          {savingsRate}%
        </Text>
      </View>

      <Text className="text-base font-semibold text-stone-900">By Kakeibo type</Text>
      {byType.every((row) => row.spent === 0 && row.budget === 0) ? (
        <EmptyState title="Nothing to review" message="Add expenses this month to see a breakdown." />
      ) : (
        byType.map((row) => {
          const over = row.budget > 0 && row.spent > row.budget;
          return (
            <View key={row.type} className="rounded-2xl bg-white px-4 py-3">
              <View className="flex-row items-center justify-between gap-2">
                <Text className="text-base font-semibold text-stone-900">
                  {CATEGORY_TYPE_LABELS[row.type]}
                </Text>
                <Text className={`text-sm font-medium ${over ? 'text-rose-700' : 'text-stone-700'}`}>
                  {formatMoney(row.spent, settings.currency)}
                  {row.budget > 0 ? ` / ${formatMoney(row.budget, settings.currency)}` : ''}
                </Text>
              </View>
              <Text className="mt-1 text-xs text-stone-500">
                {row.count} categor{row.count === 1 ? 'y' : 'ies'}
                {over ? ' · over budget' : ''}
              </Text>
            </View>
          );
        })
      )}

      <View className="rounded-2xl border border-stone-200 bg-white px-4 py-4">
        <Text className="text-base font-semibold text-stone-900">Quick reflection</Text>
        <Text className="mt-2 text-sm leading-5 text-stone-600">
          {leftover >= 0
            ? 'You stayed within income this month. Check Wants vs Needs if you want to save more next month.'
            : 'Spending passed income this month. Review Wants and Unexpected first, then adjust budgets.'}
        </Text>
      </View>
    </Screen>
  );
}
