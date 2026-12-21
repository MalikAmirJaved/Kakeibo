import { EmptyState } from '@/components/EmptyState';
import { MonthFilter } from '@/components/MonthFilter';
import { Screen } from '@/components/Screen';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { formatEntryWhen } from '@/utils/dates';
import { formatMoney } from '@/utils/money';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Alert, Pressable, Text, View } from 'react-native';

export function HistoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedMonth, setSelectedMonth, transactions, settings, removeTransaction } =
    useAppStore();

  const onDelete = (id: number, isIncome: boolean) => {
    Alert.alert(isIncome ? 'Delete income?' : 'Delete expense?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeTransaction(id);
        },
      },
    ]);
  };

  return (
    <Screen
      title="Money log"
      subtitle="Income and expenses by month"
      right={
        <MonthFilter
          value={selectedMonth}
          onChange={(month) => {
            void setSelectedMonth(month);
          }}
        />
      }
    >
      {transactions.length === 0 ? (
        <EmptyState
          title="Nothing this month"
          message="Add income or an expense, or pick another month."
          actionLabel="Add income"
          onAction={() => navigation.navigate('Add', { tab: 'income' })}
        />
      ) : (
        transactions.map((item) => {
          const isIncome = item.kind === 'income';
          return (
            <Pressable
              key={item.id}
              onPress={() =>
                navigation.navigate(isIncome ? 'EditIncome' : 'EditExpense', {
                  transactionId: item.id,
                })
              }
              onLongPress={() => onDelete(item.id, isIncome)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${isIncome ? 'income' : item.category_name ?? 'expense'}, ${formatMoney(item.amount, settings.currency)}`}
              accessibilityHint="Long press to delete"
              className="rounded-2xl bg-white px-4 py-3 active:bg-stone-50"
            >
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-stone-900">
                    {isIncome
                      ? item.income_source || item.note || 'Income'
                      : item.category_name ?? 'Uncategorized'}
                  </Text>
                  <Text className="mt-0.5 text-xs text-stone-500">
                    {isIncome ? 'Income' : 'Expense'}
                    {item.wallet_name ? ` · ${item.wallet_name}` : ''} · {formatEntryWhen(item.date)}
                    {item.note ? ` · ${item.note}` : ''}
                  </Text>


                  <Text className="mt-1 text-[11px] text-stone-400">
                    Tap to edit · long-press to delete
                  </Text>
                </View>
                <Text
                  className={`text-base font-semibold ${isIncome ? 'text-emerald-700' : 'text-stone-900'}`}
                >
                  {isIncome ? '+' : '−'}
                  {formatMoney(item.amount, settings.currency)}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
