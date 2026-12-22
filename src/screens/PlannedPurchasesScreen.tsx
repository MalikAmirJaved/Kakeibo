import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { chipClassName } from '@/components/formStyles';
import { listPlannedPurchases } from '@/db/plannedPurchases';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { PlannedPurchase, PlannedPurchaseStatus } from '@/types';
import { formatEntryWhen } from '@/utils/dates';
import {
  formatPlannedPrice,
  plannedPriceTotals,
  plannedPurchaseStatusLabel,
  PLANNED_PURCHASE_STATUSES,
} from '@/utils/plannedPurchases';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type StatusFilter = 'all' | PlannedPurchaseStatus;

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...PLANNED_PURCHASE_STATUSES,
];

export function PlannedPurchasesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { settings } = useAppStore();
  const [items, setItems] = useState<PlannedPurchase[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const loadItems = useCallback(async () => {
    setItems(await listPlannedPurchases());
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadItems();
    }, [loadItems]),
  );

  const visibleItems = useMemo(
    () => (statusFilter === 'all' ? items : items.filter((item) => item.status === statusFilter)),
    [items, statusFilter],
  );
  const plannedItems = items.filter((item) => item.status === 'planned');
  const totals = plannedPriceTotals(plannedItems);

  return (
    <Screen
      title="Planned purchases"
      subtitle="Things you plan to buy"
      onRefresh={loadItems}
      floatingAction={
        <Pressable
          onPress={() => navigation.navigate('PlannedPurchaseForm')}
          accessibilityRole="button"
          accessibilityLabel="Add planned purchase"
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
      {items.length > 0 ? (
        <View className="flex-row flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => {
            const selected = statusFilter === filter.id;
            return (
              <Pressable
                key={filter.id}
                onPress={() => setStatusFilter(filter.id)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={filter.label}
                className={chipClassName(selected, false)}
              >
                <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {plannedItems.length > 0 ? (
        <View className="rounded-2xl bg-stone-900 px-4 py-4">
          <Text className="text-sm text-stone-300">Still planned</Text>
          <Text className="mt-1 text-3xl font-bold text-white">
            {formatPlannedPrice(totals.min, totals.max, settings.currency)}
          </Text>
          <Text className="mt-1 text-sm text-stone-400">
            {plannedItems.length} item{plannedItems.length === 1 ? '' : 's'}
          </Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="Nothing planned yet"
          message="Add a purchase with a name, price range, date, and status."
          actionLabel="Add planned purchase"
          onAction={() => navigation.navigate('PlannedPurchaseForm')}
        />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title="Nothing in this status"
          message="Pick another status, or add a planned purchase."
          actionLabel="Add planned purchase"
          onAction={() => navigation.navigate('PlannedPurchaseForm')}
        />
      ) : (
        visibleItems.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              navigation.navigate('PlannedPurchaseForm', { purchaseId: item.id })
            }
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.name}, ${formatPlannedPrice(item.amount, item.amount_max, settings.currency)}, ${plannedPurchaseStatusLabel(item.status)}`}
            className="rounded-2xl bg-white px-4 py-3 active:bg-stone-50"
          >
            <Text className="text-base font-semibold text-stone-900">{item.name}</Text>
            <Text className="mt-1 text-base font-semibold text-stone-900">
              {formatPlannedPrice(item.amount, item.amount_max, settings.currency)}
            </Text>
            <Text className="mt-0.5 text-xs text-stone-500">
              {plannedPurchaseStatusLabel(item.status)} · {formatEntryWhen(item.date)}
              {item.note ? ` · ${item.note}` : ''}
            </Text>
          </Pressable>
        ))
      )}
    </Screen>
  );
}
