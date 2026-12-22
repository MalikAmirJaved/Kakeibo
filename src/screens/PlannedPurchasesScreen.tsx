import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { listPlannedPurchases } from '@/db/plannedPurchases';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { PlannedPurchase } from '@/types';
import { formatEntryWhen } from '@/utils/dates';
import { formatMoney } from '@/utils/money';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export function PlannedPurchasesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { settings } = useAppStore();
  const [items, setItems] = useState<PlannedPurchase[]>([]);

  const loadItems = useCallback(async () => {
    setItems(await listPlannedPurchases());
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadItems();
    }, [loadItems]),
  );

  const total = items.reduce((sum, item) => sum + item.amount, 0);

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
        <View className="rounded-2xl bg-stone-900 px-4 py-4">
          <Text className="text-sm text-stone-300">Planned total</Text>
          <Text className="mt-1 text-3xl font-bold text-white">
            {formatMoney(total, settings.currency)}
          </Text>
          <Text className="mt-1 text-sm text-stone-400">
            {items.length} item{items.length === 1 ? '' : 's'}
          </Text>
        </View>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="Nothing planned yet"
          message="Add a purchase with a name, price, and date."
          actionLabel="Add planned purchase"
          onAction={() => navigation.navigate('PlannedPurchaseForm')}
        />
      ) : (
        items.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              navigation.navigate('PlannedPurchaseForm', { purchaseId: item.id })
            }
            accessibilityRole="button"
            accessibilityLabel={`Edit ${item.name}, ${formatMoney(item.amount, settings.currency)}`}
            className="rounded-2xl bg-white px-4 py-3 active:bg-stone-50"
          >
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-base font-semibold text-stone-900">{item.name}</Text>
                <Text className="mt-0.5 text-xs text-stone-500">
                  {formatEntryWhen(item.date)}
                  {item.note ? ` · ${item.note}` : ''}
                </Text>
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
