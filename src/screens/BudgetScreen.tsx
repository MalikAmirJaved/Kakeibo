import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import { formatMoney } from '@/utils/money';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

export function BudgetScreen() {
  const {
    categories,
    settings,
    saveCategoryBudget,
    saveMonthlyIncome,
    saveCurrency,
    spentByCategory,
  } = useAppStore();
  const [incomeText, setIncomeText] = useState(String(settings.monthlyIncome || ''));
  const [currencyText, setCurrencyText] = useState(settings.currency);
  const [budgetDrafts, setBudgetDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    setIncomeText(String(settings.monthlyIncome || ''));
  }, [settings.monthlyIncome]);

  useEffect(() => {
    setCurrencyText(settings.currency);
  }, [settings.currency]);

  useEffect(() => {
    const next: Record<number, string> = {};
    for (const category of categories) {
      next[category.id] = String(category.budget_amount);
    }
    setBudgetDrafts(next);
  }, [categories]);

  const saveIncome = async () => {
    const amount = Number(incomeText);
    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert('Invalid income', 'Enter a valid monthly income (0 or more).');
      return;
    }
    await saveMonthlyIncome(amount);
    Alert.alert('Saved', 'Monthly income updated.');
  };

  const saveCurrencyCode = async () => {
    const code = currencyText.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) {
      Alert.alert('Invalid currency', 'Use a 3-letter code like PKR or USD.');
      return;
    }
    await saveCurrency(code);
    Alert.alert('Saved', `Currency set to ${code}.`);
  };

  const saveBudget = async (id: number) => {
    const amount = Number(budgetDrafts[id]);
    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert('Invalid budget', 'Enter a valid amount (0 or more).');
      return;
    }
    await saveCategoryBudget(id, amount);
    Alert.alert('Saved', 'Category budget updated.');
  };

  return (
    <Screen title="Budget" subtitle="Income, currency, and category limits">
      <View className="gap-2 rounded-2xl bg-white px-4 py-4">
        <Text className="text-sm font-medium text-stone-700">Monthly income</Text>
        <TextInput
          className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
          keyboardType="decimal-pad"
          value={incomeText}
          onChangeText={setIncomeText}
          accessibilityLabel="Monthly income"
          placeholder="0"
        />
        <Pressable
          onPress={() => void saveIncome()}
          accessibilityRole="button"
          accessibilityLabel="Save monthly income"
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">Save income</Text>
        </Pressable>
      </View>

      <View className="gap-2 rounded-2xl bg-white px-4 py-4">
        <Text className="text-sm font-medium text-stone-700">Currency code</Text>
        <TextInput
          className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={3}
          value={currencyText}
          onChangeText={setCurrencyText}
          accessibilityLabel="Currency code"
          placeholder="PKR"
        />
        <Pressable
          onPress={() => void saveCurrencyCode()}
          accessibilityRole="button"
          accessibilityLabel="Save currency"
          className="min-h-11 items-center justify-center rounded-xl border border-stone-300 py-3"
        >
          <Text className="font-medium text-stone-800">Save currency</Text>
        </Pressable>
      </View>

      {categories.map((category) => {
        const spent = spentByCategory[category.id] ?? 0;
        return (
          <View key={category.id} className="gap-2 rounded-2xl bg-white px-4 py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-base font-semibold text-stone-900">{category.name}</Text>
                <Text className="text-xs text-stone-500">
                  {CATEGORY_TYPE_LABELS[category.type]} · spent{' '}
                  {formatMoney(spent, settings.currency)}
                </Text>
              </View>
            </View>
            <TextInput
              className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
              keyboardType="decimal-pad"
              value={budgetDrafts[category.id] ?? ''}
              onChangeText={(text) =>
                setBudgetDrafts((prev) => ({
                  ...prev,
                  [category.id]: text,
                }))
              }
              accessibilityLabel={`${category.name} budget`}
            />
            <Pressable
              onPress={() => void saveBudget(category.id)}
              accessibilityRole="button"
              accessibilityLabel={`Save ${category.name} budget`}
              className="min-h-11 items-center justify-center rounded-xl border border-stone-300 py-3"
            >
              <Text className="font-medium text-stone-800">Save budget</Text>
            </Pressable>
          </View>
        );
      })}
    </Screen>
  );
}
