import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import type { RootStackParamList, RootTabParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { monthLabel } from '@/utils/dates';
import { formatMoney } from '@/utils/money';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { addMonths } from 'date-fns';
import { Alert, Pressable, Text, View } from 'react-native';

type HistoryNav = CompositeNavigationProp<
  BottomTabNavigationProp<RootTabParamList, 'History'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HistoryScreen() {
  const navigation = useNavigation<HistoryNav>();

  const {
    selectedMonth,
    setSelectedMonth,
    transactions,
    settings,
    removeExpense,
  } = useAppStore();

  const shiftMonth = async (delta: number) => {
    await setSelectedMonth(addMonths(selectedMonth, delta));
  };

  const onDelete = (id: number) => {
    Alert.alert('Delete expense?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeExpense(id);
        },
      },
    ]);
  };

  return (
    <Screen
      title="History"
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
      {transactions.length === 0 ? (
        <EmptyState title="Nothing this month" message="Add an expense or switch months." />
      ) : (
        transactions.map((item) => (
          <Pressable
            key={item.id}
            onPress={() => navigation.navigate('EditExpense', { transactionId: item.id })}
            onLongPress={() => onDelete(item.id)}
            className="rounded-2xl bg-white px-4 py-3 active:bg-stone-50"
          >
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-base font-semibold text-stone-900">
                  {item.category_name ?? 'Uncategorized'}
                </Text>
                <Text className="mt-0.5 text-xs text-stone-500">
                  {item.date}
                  {item.note ? ` · ${item.note}` : ''}
                </Text>
                <Text className="mt-1 text-[11px] text-stone-400">Tap to edit · long-press to delete</Text>
              </View>
              <Text className="text-base font-semibold text-stone-900">
                {formatMoney(item.amount, settings.currency)}
              </Text>
            </View>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
