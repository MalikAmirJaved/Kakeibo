import { CategoryFormModal } from '@/components/CategoryFormModal';
import { Screen } from '@/components/Screen';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { Category, CategoryType } from '@/types';
import { exportBackupFile, importBackupFile } from '@/utils/backupFiles';
import { formatMoney } from '@/utils/money';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

type EditorState =
  | { mode: 'closed' }
  | { mode: 'add' }
  | { mode: 'edit'; category: Category };

export function BudgetScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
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
  const [savingMoney, setSavingMoney] = useState(false);
  const [busyBackup, setBusyBackup] = useState(false);
  const [editor, setEditor] = useState<EditorState>({ mode: 'closed' });

  useEffect(() => {
    setIncomeText(String(settings.monthlyIncome || ''));
  }, [settings.monthlyIncome]);

  useEffect(() => {
    setCurrencyText(settings.currency);
  }, [settings.currency]);

  const totalLimit = categories.reduce((sum, item) => sum + item.budget_amount, 0);

  const saveMoneyBasics = async () => {
    const income = Number(incomeText);
    const currency = currencyText.trim().toUpperCase();
    if (!Number.isFinite(income) || income < 0) {
      Alert.alert('Check income', 'Enter your monthly income as 0 or more.');
      return;
    }
    if (!/^[A-Z]{3}$/.test(currency)) {
      Alert.alert('Check currency', 'Use a 3-letter code like PKR or USD.');
      return;
    }
    try {
      setSavingMoney(true);
      await saveMonthlyIncome(income);
      await saveCurrency(currency);
      Alert.alert('Saved', 'Income and currency updated.');
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSavingMoney(false);
    }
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

  const closeEditor = () => setEditor({ mode: 'closed' });

  const confirmDelete = (category: Category) => {
    Alert.alert(
      'Delete category?',
      `"${category.name}" will be removed. Past expenses stay, but lose this label.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              await removeCategory(category.id);
              closeEditor();
            })();
          },
        },
      ],
    );
  };

  return (
    <Screen
      title="Budgets & income"
      subtitle="How much you earn, and limits for each category"
      right={
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Done"
          className="rounded-lg bg-white px-3 py-2"
        >
          <Text className="text-sm font-medium text-stone-800">Done</Text>
        </Pressable>
      }
    >
      <View className="gap-3 rounded-2xl bg-white px-4 py-4">
        <Text className="text-base font-semibold text-stone-900">1. Your money</Text>
        <Text className="text-sm leading-5 text-stone-500">
          Set what you earn this month and which currency to show.
        </Text>

        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Monthly income</Text>
          <TextInput
            className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
            keyboardType="decimal-pad"
            value={incomeText}
            onChangeText={setIncomeText}
            accessibilityLabel="Monthly income"
            placeholder="e.g. 80000"
          />
        </View>

        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Currency</Text>
          <TextInput
            className="rounded-xl border border-stone-300 px-4 py-3 text-base text-stone-900"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={3}
            value={currencyText}
            onChangeText={setCurrencyText}
            accessibilityLabel="Currency"
            placeholder="PKR"
          />
        </View>

        <Pressable
          onPress={() => void saveMoneyBasics()}
          disabled={savingMoney}
          accessibilityRole="button"
          accessibilityLabel="Save income and currency"
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">
            {savingMoney ? 'Saving…' : 'Save income & currency'}
          </Text>
        </Pressable>
      </View>

      <View className="gap-3">
        <View className="flex-row items-end justify-between gap-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-stone-900">2. Category limits</Text>
            <Text className="mt-1 text-sm text-stone-500">
              Total planned:{' '}
              <Text className="font-medium text-stone-800">
                {formatMoney(totalLimit, settings.currency)}
              </Text>
            </Text>
          </View>
          <Pressable
            onPress={() => setEditor({ mode: 'add' })}
            accessibilityRole="button"
            accessibilityLabel="Add category"
            className="min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 py-2"
          >
            <Text className="text-sm font-semibold text-white">Add</Text>
          </Pressable>
        </View>

        {categories.length === 0 ? (
          <View className="rounded-2xl border border-dashed border-stone-300 bg-white px-4 py-8">
            <Text className="text-center text-base font-semibold text-stone-800">
              No categories yet
            </Text>
            <Text className="mt-1 text-center text-sm text-stone-500">
              Tap Add to create your first spending limit.
            </Text>
          </View>
        ) : (
          categories.map((category) => {
            const spent = spentByCategory[category.id] ?? 0;
            const over = category.budget_amount > 0 && spent > category.budget_amount;
            return (
              <Pressable
                key={category.id}
                onPress={() => setEditor({ mode: 'edit', category })}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${category.name}`}
                className="rounded-2xl bg-white px-4 py-4 active:bg-stone-50"
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-stone-900">{category.name}</Text>
                    <Text className="mt-1 text-xs text-stone-500">
                      {CATEGORY_TYPE_LABELS[category.type as CategoryType]}
                    </Text>
                  </View>
                  <Text className="text-sm font-medium text-stone-500">Edit</Text>
                </View>
                <Text
                  className={`mt-3 text-sm font-medium ${over ? 'text-rose-700' : 'text-stone-700'}`}
                >
                  Spent {formatMoney(spent, settings.currency)}
                  {'  ·  '}
                  Limit {formatMoney(category.budget_amount, settings.currency)}
                  {over ? '  ·  Over' : ''}
                </Text>
              </Pressable>
            );
          })
        )}
      </View>

      <View className="gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-4">
        <Text className="text-base font-semibold text-stone-900">Backup</Text>
        <Text className="text-sm leading-5 text-stone-500">
          Optional. Save a copy of your data on this phone, or restore from a file.
        </Text>
        <View className="mt-1 flex-row gap-2">
          <Pressable
            onPress={() => void onExport()}
            disabled={busyBackup}
            accessibilityRole="button"
            accessibilityLabel="Export backup"
            className="min-h-11 flex-1 items-center justify-center rounded-xl border border-stone-300 py-3"
          >
            <Text className="font-medium text-stone-800">
              {busyBackup ? 'Working…' : 'Export'}
            </Text>
          </Pressable>
          <Pressable
            onPress={onImport}
            disabled={busyBackup}
            accessibilityRole="button"
            accessibilityLabel="Import backup"
            className="min-h-11 flex-1 items-center justify-center rounded-xl border border-stone-300 py-3"
          >
            <Text className="font-medium text-stone-800">Import</Text>
          </Pressable>
        </View>
      </View>

      <CategoryFormModal
        visible={editor.mode !== 'closed'}
        mode={editor.mode === 'edit' ? 'edit' : 'add'}
        currency={settings.currency}
        initial={
          editor.mode === 'edit'
            ? {
                name: editor.category.name,
                type: editor.category.type,
                budget: String(editor.category.budget_amount),
              }
            : undefined
        }
        onClose={closeEditor}
        onSubmit={async (values) => {
          if (editor.mode === 'edit') {
            await editCategory({
              id: editor.category.id,
              name: values.name,
              type: values.type,
              budgetAmount: values.budgetAmount,
            });
            return;
          }
          await addCategory(values);
        }}
        onDelete={
          editor.mode === 'edit' ? () => confirmDelete(editor.category) : undefined
        }
      />
    </Screen>
  );
}
