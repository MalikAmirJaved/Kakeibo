import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import { formatMoney } from '@/utils/money';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

export function BudgetScreen() {
  const { categories, settings, saveCategoryBudget, saveMonthlyIncome, spentByCategory } =
    useAppStore();
  const [incomeText, setIncomeText] = useState(String(settings.monthlyIncome || ''));
  const [budgetDrafts, setBudgetDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    setIncomeText(String(settings.monthlyIncome || ''));
  }, [settings.monthlyIncome]);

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
      Alert.alert('Invalid income', 'Enter a valid monthly income.');
      return;
    }
    await saveMonthlyIncome(amount);
    Alert.alert('Saved', 'Monthly income updated.');
  };

  const saveBudget = async (id: number) => {
    const amount = Number(budgetDrafts[id]);
    if (!Number.isFinite(amount) || amount < 0) {
      Alert.alert('Invalid budget', 'Enter a valid amount.');
      return;
    }
    await saveCategoryBudget(id, amount);
  };

  return (
    <Screen title="Budget" subtitle="Set income and category limits">
      <View className="gap-2 rounded-2xl bg-white px-4 py-4">
        <Text className="text-sm font-medium text-stone-700">Monthly income ({settings.currency})</Text>
        <TextInput
          className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
          keyboardType="decimal-pad"
          value={incomeText}
          onChangeText={setIncomeText}
        />
        <Pressable onPress={() => void saveIncome()} className="items-center rounded-xl bg-stone-900 py-3">
          <Text className="font-semibold text-white">Save income</Text>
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
            />
            <Pressable
              onPress={() => void saveBudget(category.id)}
              className="items-center rounded-xl border border-stone-300 py-3"
            >
              <Text className="font-medium text-stone-800">Save budget</Text>
            </Pressable>
          </View>
        );
      })}
    </Screen>
  );
}
