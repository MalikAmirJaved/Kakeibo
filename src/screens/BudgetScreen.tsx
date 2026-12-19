import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useAppStore } from '@/store/useAppStore';
import type { CategoryType } from '@/types';
import { exportBackupFile, importBackupFile } from '@/utils/backupFiles';
import { formatMoney } from '@/utils/money';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

const TYPE_OPTIONS: CategoryType[] = ['needs', 'wants', 'culture', 'unexpected'];

export function BudgetScreen() {
  const {
    categories,
    settings,
    saveMonthlyIncome,
    saveCurrency,
    spentByCategory,
    addCategory,
    editCategory,
    removeCategory,
    refresh,
  } = useAppStore();

  const [incomeText, setIncomeText] = useState(String(settings.monthlyIncome || ''));
  const [currencyText, setCurrencyText] = useState(settings.currency);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<CategoryType>('needs');
  const [newBudget, setNewBudget] = useState('0');
  const [drafts, setDrafts] = useState<
    Record<number, { name: string; type: CategoryType; budget: string }>
  >({});
  const [busyBackup, setBusyBackup] = useState(false);

  useEffect(() => {
    setIncomeText(String(settings.monthlyIncome || ''));
  }, [settings.monthlyIncome]);

  useEffect(() => {
    setCurrencyText(settings.currency);
  }, [settings.currency]);

  useEffect(() => {
    const next: Record<number, { name: string; type: CategoryType; budget: string }> = {};
    for (const category of categories) {
      next[category.id] = {
        name: category.name,
        type: category.type,
        budget: String(category.budget_amount),
      };
    }
    setDrafts(next);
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

  const onAddCategory = async () => {
    const budgetAmount = Number(newBudget);
    if (!newName.trim()) {
      Alert.alert('Name required', 'Enter a category name.');
      return;
    }
    if (!Number.isFinite(budgetAmount) || budgetAmount < 0) {
      Alert.alert('Invalid budget', 'Enter a valid amount (0 or more).');
      return;
    }
    await addCategory({ name: newName, type: newType, budgetAmount });
    setNewName('');
    setNewBudget('0');
    setNewType('needs');
    Alert.alert('Added', 'Category created.');
  };

  const onSaveCategory = async (id: number) => {
    const draft = drafts[id];
    if (!draft) return;
    const budgetAmount = Number(draft.budget);
    if (!draft.name.trim()) {
      Alert.alert('Name required', 'Enter a category name.');
      return;
    }
    if (!Number.isFinite(budgetAmount) || budgetAmount < 0) {
      Alert.alert('Invalid budget', 'Enter a valid amount (0 or more).');
      return;
    }
    await editCategory({
      id,
      name: draft.name,
      type: draft.type,
      budgetAmount,
    });
    Alert.alert('Saved', 'Category updated.');
  };

  const onDeleteCategory = (id: number, name: string) => {
    Alert.alert('Delete category?', `"${name}" will be removed. Expenses keep their amounts.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeCategory(id);
        },
      },
    ]);
  };

  const onExport = async () => {
    try {
      setBusyBackup(true);
      await exportBackupFile();
    } catch (error) {
      Alert.alert('Export failed', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setBusyBackup(false);
    }
  };

  const onImport = () => {
    Alert.alert(
      'Replace all data?',
      'Importing a backup replaces categories, expenses, and settings on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                setBusyBackup(true);
                const result = await importBackupFile();
                if (result === 'canceled') return;
                await refresh();
                Alert.alert('Imported', 'Backup restored on this device.');
              } catch (error) {
                Alert.alert('Import failed', error instanceof Error ? error.message : 'Try again.');
              } finally {
                setBusyBackup(false);
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <Screen title="Budgets & income" subtitle="Set limits and manage categories">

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

      <Text className="text-base font-semibold text-stone-900">Add category</Text>
      <View className="gap-2 rounded-2xl bg-white px-4 py-4">
        <TextInput
          className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
          placeholder="Name"
          value={newName}
          onChangeText={setNewName}
          accessibilityLabel="New category name"
        />
        <View className="flex-row flex-wrap gap-2">
          {TYPE_OPTIONS.map((type) => {
            const selected = newType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setNewType(type)}
                className={`rounded-full px-3 py-2 ${selected ? 'bg-stone-900' : 'border border-stone-300 bg-white'}`}
              >
                <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                  {CATEGORY_TYPE_LABELS[type]}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
          keyboardType="decimal-pad"
          placeholder="Budget"
          value={newBudget}
          onChangeText={setNewBudget}
          accessibilityLabel="New category budget"
        />
        <Pressable
          onPress={() => void onAddCategory()}
          accessibilityRole="button"
          accessibilityLabel="Add category"
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">Add category</Text>
        </Pressable>
      </View>

      <Text className="text-base font-semibold text-stone-900">Categories</Text>
      {categories.map((category) => {
        const spent = spentByCategory[category.id] ?? 0;
        const draft = drafts[category.id];
        if (!draft) return null;

        return (
          <View key={category.id} className="gap-2 rounded-2xl bg-white px-4 py-4">
            <Text className="text-xs text-stone-500">
              Spent {formatMoney(spent, settings.currency)}
            </Text>
            <TextInput
              className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
              value={draft.name}
              onChangeText={(text) =>
                setDrafts((prev) => ({
                  ...prev,
                  [category.id]: { ...draft, name: text },
                }))
              }
              accessibilityLabel={`${category.name} name`}
            />
            <View className="flex-row flex-wrap gap-2">
              {TYPE_OPTIONS.map((type) => {
                const selected = draft.type === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() =>
                      setDrafts((prev) => ({
                        ...prev,
                        [category.id]: { ...draft, type },
                      }))
                    }
                    className={`rounded-full px-3 py-2 ${selected ? 'bg-stone-900' : 'border border-stone-300 bg-white'}`}
                  >
                    <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                      {CATEGORY_TYPE_LABELS[type]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
              keyboardType="decimal-pad"
              value={draft.budget}
              onChangeText={(text) =>
                setDrafts((prev) => ({
                  ...prev,
                  [category.id]: { ...draft, budget: text },
                }))
              }
              accessibilityLabel={`${category.name} budget`}
            />
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => void onSaveCategory(category.id)}
                accessibilityRole="button"
                accessibilityLabel={`Save ${category.name}`}
                className="min-h-11 flex-1 items-center justify-center rounded-xl border border-stone-300 py-3"
              >
                <Text className="font-medium text-stone-800">Save</Text>
              </Pressable>
              <Pressable
                onPress={() => onDeleteCategory(category.id, category.name)}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${category.name}`}
                className="min-h-11 items-center justify-center rounded-xl border border-rose-300 px-4 py-3"
              >
                <Text className="font-medium text-rose-700">Delete</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      <Text className="text-base font-semibold text-stone-900">Backup</Text>
      <View className="gap-2 rounded-2xl bg-white px-4 py-4">
        <Text className="text-sm leading-5 text-stone-600">
          Export a JSON file you can save offline, or import one to replace data on this phone.
        </Text>
        <Pressable
          onPress={() => void onExport()}
          disabled={busyBackup}
          accessibilityRole="button"
          accessibilityLabel="Export backup"
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">
            {busyBackup ? 'Working…' : 'Export backup'}
          </Text>
        </Pressable>
        <Pressable
          onPress={onImport}
          disabled={busyBackup}
          accessibilityRole="button"
          accessibilityLabel="Import backup"
          className="min-h-11 items-center justify-center rounded-xl border border-stone-300 py-3"
        >
          <Text className="font-medium text-stone-800">Import backup</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
