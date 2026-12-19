import { EmptyState } from '@/components/EmptyState';
import { MonthFilter } from '@/components/MonthFilter';
import { Screen } from '@/components/Screen';
import { SpendBarChart } from '@/components/SpendBarChart';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import type { CategoryType } from '@/types';
import { formatMoney } from '@/utils/money';
import { Text, View } from 'react-native';



const TYPE_ORDER: CategoryType[] = ['needs', 'wants', 'culture', 'unexpected'];

export function ReviewScreen() {
  const {
    selectedMonth,
    setSelectedMonth,
    categories,
    spentByCategory,
    monthSpent,
    monthIncome,
    settings,
    transactions,
  } = useAppStore();

  const byType = TYPE_ORDER.map((type) => {
    const typeCategories = categories.filter((c) => c.type === type);
    const budget = typeCategories.reduce((sum, c) => sum + c.budget_amount, 0);
    const spent = typeCategories.reduce((sum, c) => sum + (spentByCategory[c.id] ?? 0), 0);
    return { type, budget, spent, count: typeCategories.length };
  });

  const expenseCount = transactions.filter((item) => item.kind !== 'income').length;
  const leftover = monthIncome - monthSpent;
  const savingsRate = monthIncome > 0 ? Math.round((leftover / monthIncome) * 100) : 0;


  return (
    <Screen
      title="Month review"
      subtitle="How this month looks overall"
      right={
        <MonthFilter
          value={selectedMonth}
          onChange={(month) => {
            void setSelectedMonth(month);
          }}
        />
      }
    >

      <View className="gap-2 rounded-2xl bg-stone-900 px-4 py-4">
        <Text className="text-sm text-stone-300">Total spent</Text>
        <Text className="text-3xl font-bold text-white">
          {formatMoney(monthSpent, settings.currency)}
        </Text>

        <Text className="text-sm text-stone-300">
          Income {formatMoney(monthIncome, settings.currency)} ·{' '}
          <Text className={leftover >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
            {formatMoney(leftover, settings.currency)} left
          </Text>
        </Text>
        <Text className="text-sm text-stone-400">
          {expenseCount} expense{expenseCount === 1 ? '' : 's'} · savings rate {savingsRate}%
        </Text>

      </View>

      <SpendBarChart
        rows={byType.map(({ type, spent }) => ({ type, spent }))}
        currency={settings.currency}
      />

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
          {monthIncome <= 0
            ? 'Add income entries on Home so leftover and savings make sense.'
            : leftover >= 0
              ? 'You stayed within income this month. Check Wants vs Needs if you want to save more next month.'
              : 'Spending passed income this month. Review Wants and Unexpected first, then adjust budgets.'}

        </Text>
      </View>
    </Screen>
  );
}
