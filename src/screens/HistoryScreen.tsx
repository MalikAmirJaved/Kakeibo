import { DateRangeFilter } from '@/components/DateRangeFilter';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { chipClassName } from '@/components/formStyles';
import { listTransactionsInRange } from '@/db/transactions';
import { useDisplayMoney } from '@/hooks/useDisplayMoney';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { CategoryType, TransactionKind, TransactionWithCategory } from '@/types';
import { defaultMonthDateRange, formatEntryWhen } from '@/utils/dates';
import {
  entryAmountClass,
  entryAmountPrefix,
  entryKindLabel,
  entryTitle,
} from '@/utils/entries';
import { transactionTouchesWallet } from '@/utils/wallets';

import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

type KindFilter = 'all' | TransactionKind;
type TypeFilter = 'all' | CategoryType;

const KIND_OPTIONS: { id: KindFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'income', label: 'Income' },
  { id: 'expense', label: 'Expense' },
  { id: 'transfer', label: 'Transfer' },
];

const TYPE_OPTIONS: { id: TypeFilter; label: string }[] = [
  { id: 'all', label: 'All types' },
  { id: 'needs', label: 'Needs' },
  { id: 'wants', label: 'Wants' },
  { id: 'culture', label: 'Culture' },
  { id: 'unexpected', label: 'Unexpected' },
];

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      className={chipClassName(selected, false)}
    >
      <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>{label}</Text>
    </Pressable>
  );
}

export function HistoryScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    removeTransaction,
    wallets,
    categories,
    incomeSources,
    refresh,
  } = useAppStore();
  const { hidden, money } = useDisplayMoney();

  const initialRange = defaultMonthDateRange();
  const [from, setFrom] = useState(initialRange.from);
  const [to, setTo] = useState(initialRange.to);
  const [entries, setEntries] = useState<TransactionWithCategory[]>([]);

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [walletFilter, setWalletFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<number | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<string | 'all'>('all');

  const loadEntries = useCallback(async (nextFrom = from, nextTo = to) => {
    const rows = await listTransactionsInRange(nextFrom, nextTo);
    setEntries(rows);
  }, [from, to]);

  useFocusEffect(
    useCallback(() => {
      void loadEntries();
    }, [loadEntries]),
  );

  const showExpenseFilters = kindFilter === 'all' || kindFilter === 'expense';
  const showIncomeFilters = kindFilter === 'all' || kindFilter === 'income';
  const showMoneyFilters = kindFilter !== 'transfer';

  const filtersActive =
    kindFilter !== 'all' ||
    walletFilter !== 'all' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    sourceFilter !== 'all';

  const clearFilters = () => {
    setKindFilter('all');
    setWalletFilter('all');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSourceFilter('all');
  };

  const sourceOptions = Array.from(
    new Set([
      ...incomeSources.map((source) => source.name),
      ...entries
        .filter((item) => item.kind === 'income')
        .map((item) => (item.income_source || '').trim())
        .filter(Boolean),
    ]),
  ).sort((a, b) => a.localeCompare(b));

  const filtered = entries.filter((item) => {
    if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
    if (walletFilter !== 'all' && !transactionTouchesWallet(item, Number(walletFilter))) {
      return false;
    }

    if (item.kind === 'transfer') {
      if (typeFilter !== 'all' || categoryFilter !== 'all' || sourceFilter !== 'all') return false;
      return true;
    }

    if (item.kind === 'expense') {
      if (typeFilter !== 'all' && item.category_type !== typeFilter) return false;
      if (categoryFilter !== 'all' && Number(item.category_id) !== Number(categoryFilter)) {
        return false;
      }
      if (sourceFilter !== 'all') return false;
    } else {
      if (typeFilter !== 'all' || categoryFilter !== 'all') return false;
      if (sourceFilter !== 'all') {
        const source = (item.income_source || '').trim();
        if (source !== sourceFilter) return false;
      }
    }

    return true;
  });

  const onDelete = (id: number, kind: TransactionWithCategory['kind']) => {
    const label = kind === 'income' ? 'income' : kind === 'transfer' ? 'transfer' : 'expense';
    Alert.alert(`Delete ${label}?`, 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await removeTransaction(id);
            await loadEntries();
          })();
        },
      },
    ]);
  };

  return (
    <Screen
      title="Money log"
      subtitle="Income, expenses, and transfers by date"
      onRefresh={async () => {
        await refresh();
        await loadEntries();
      }}
    >
      <View className="gap-3">
        <DateRangeFilter
          from={from}
          to={to}
          onChange={({ from: nextFrom, to: nextTo }) => {
            setFrom(nextFrom);
            setTo(nextTo);
            void loadEntries(nextFrom, nextTo);
          }}
        />

        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Type</Text>
          <View className="flex-row flex-wrap gap-2">
            {KIND_OPTIONS.map((option) => (
              <FilterChip
                key={option.id}
                label={option.label}
                selected={kindFilter === option.id}
                onPress={() => {
                  setKindFilter(option.id);
                  if (option.id === 'income' || option.id === 'transfer') {
                    setTypeFilter('all');
                    setCategoryFilter('all');
                  }
                  if (option.id === 'expense' || option.id === 'transfer') {
                    setSourceFilter('all');
                  }
                }}
              />
            ))}
          </View>
        </View>

        {wallets.length > 0 ? (
          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Wallet</Text>
            <View className="flex-row flex-wrap gap-2">
              <FilterChip
                label="All"
                selected={walletFilter === 'all'}
                onPress={() => setWalletFilter('all')}
              />
              {wallets.map((wallet) => (
                <FilterChip
                  key={wallet.id}
                  label={wallet.name}
                  selected={walletFilter === wallet.id}
                  onPress={() => setWalletFilter(wallet.id)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {showMoneyFilters && showExpenseFilters ? (
          <>
            <View className="gap-2">
              <Text className="text-sm font-medium text-stone-700">Spend type</Text>
              <View className="flex-row flex-wrap gap-2">
                {TYPE_OPTIONS.map((option) => (
                  <FilterChip
                    key={option.id}
                    label={option.label}
                    selected={typeFilter === option.id}
                    onPress={() => setTypeFilter(option.id)}
                  />
                ))}
              </View>
            </View>

            {categories.length > 0 ? (
              <View className="gap-2">
                <Text className="text-sm font-medium text-stone-700">Category</Text>
                <View className="flex-row flex-wrap gap-2">
                  <FilterChip
                    label="All"
                    selected={categoryFilter === 'all'}
                    onPress={() => setCategoryFilter('all')}
                  />
                  {categories
                    .filter((category) => typeFilter === 'all' || category.type === typeFilter)
                    .map((category) => (
                      <FilterChip
                        key={category.id}
                        label={category.name}
                        selected={categoryFilter === category.id}
                        onPress={() => setCategoryFilter(category.id)}
                      />
                    ))}
                </View>
              </View>
            ) : null}
          </>
        ) : null}

        {showMoneyFilters && showIncomeFilters && sourceOptions.length > 0 ? (
          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Where from</Text>
            <View className="flex-row flex-wrap gap-2">
              <FilterChip
                label="All"
                selected={sourceFilter === 'all'}
                onPress={() => setSourceFilter('all')}
              />
              {sourceOptions.map((name) => (
                <FilterChip
                  key={name}
                  label={name}
                  selected={sourceFilter === name}
                  onPress={() => setSourceFilter(name)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {filtersActive ? (
          <Pressable
            onPress={clearFilters}
            accessibilityRole="button"
            accessibilityLabel="Clear filters"
            className="self-start"
          >
            <Text className="text-sm font-medium text-stone-500">Clear filters</Text>
          </Pressable>
        ) : null}

        <Text className="text-xs text-stone-500">
          {filtered.length} of {entries.length} in range
        </Text>
      </View>

      {entries.length === 0 ? (
        <EmptyState
          title="Nothing in this range"
          message="Add income or an expense, or widen the dates."
          actionLabel="Add income"
          onAction={() => navigation.navigate('Add', { tab: 'income' })}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matches"
          message="Try another filter, or clear filters to see everything."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        filtered.map((item) => {
          const viewingWalletId = walletFilter === 'all' ? null : walletFilter;
          const editRoute =
            item.kind === 'income'
              ? 'EditIncome'
              : item.kind === 'transfer'
                ? 'EditTransfer'
                : 'EditExpense';
          return (
            <Pressable
              key={item.id}
              onPress={() =>
                navigation.navigate(editRoute, {
                  transactionId: item.id,
                })
              }
              onLongPress={() => onDelete(item.id, item.kind)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${entryTitle(item)}, ${money(item.amount)}`}
              accessibilityHint="Long press to delete"
              className="rounded-2xl bg-white px-4 py-3 active:bg-stone-50"
            >
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-stone-900">
                    {entryTitle(item)}
                  </Text>
                  <Text className="mt-0.5 text-xs text-stone-500">
                    {entryKindLabel(item)}
                    {item.kind !== 'transfer' && item.wallet_name ? ` · ${item.wallet_name}` : ''} · {formatEntryWhen(item.date)}
                    {item.note ? ` · ${item.note}` : ''}
                  </Text>
                  <Text className="mt-1 text-[11px] text-stone-400">
                    Tap to edit · long-press to delete
                  </Text>
                </View>
                <Text
                  className={`text-base font-semibold ${entryAmountClass(item, viewingWalletId)}`}
                >
                  {hidden ? '' : entryAmountPrefix(item, viewingWalletId)}
                  {money(item.amount)}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}
