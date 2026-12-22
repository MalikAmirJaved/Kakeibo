import { CategoryFormModal } from '@/components/CategoryFormModal';
import { FieldError } from '@/components/FieldError';
import { inputClassName } from '@/components/formStyles';
import { Screen } from '@/components/Screen';
import { WalletFormModal } from '@/components/WalletFormModal';
import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { getWalletBalance } from '@/db/wallets';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { Category, CategoryType, Wallet } from '@/types';
import { canUseDeviceLock, promptDeviceUnlock } from '@/utils/appLock';
import { extraWallets } from '@/utils/wallets';
import { exportBackupFile, importBackupFile } from '@/utils/backupFiles';
import { categoryDisplayName } from '@/utils/categories';
import { formatMoney } from '@/utils/money';
import { validateCurrencyCode } from '@/utils/validation';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

type EditorState =
  | { mode: 'closed' }
  | { mode: 'add' }
  | { mode: 'edit'; category: Category };

type WalletEditor =
  | { mode: 'closed' }
  | { mode: 'add' }
  | { mode: 'edit'; wallet: Wallet };

export function BudgetScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    categories,
    wallets,
    settings,
    saveCurrency,
    saveAppLockEnabled,
    spentByCategory,
    addCategory,
    editCategory,
    removeCategory,
    addWallet,
    editWallet,
    removeWallet,
    refresh,
    monthIncome,
  } = useAppStore();

  const [currencyText, setCurrencyText] = useState(settings.currency);
  const [currencyError, setCurrencyError] = useState<string | undefined>();
  const [savingCurrency, setSavingCurrency] = useState(false);
  const [busyBackup, setBusyBackup] = useState(false);
  const [busyLock, setBusyLock] = useState(false);
  const [editor, setEditor] = useState<EditorState>({ mode: 'closed' });
  const [walletEditor, setWalletEditor] = useState<WalletEditor>({ mode: 'closed' });


  useEffect(() => {
    setCurrencyText(settings.currency);
    setCurrencyError(undefined);
  }, [settings.currency]);

  const totalLimit = categories.reduce((sum, item) => sum + item.budget_amount, 0);

  const saveCurrencyOnly = async () => {
    const result = validateCurrencyCode(currencyText);
    if (result !== true) {
      setCurrencyError(result);
      return;
    }
    setCurrencyError(undefined);
    const currency = currencyText.trim().toUpperCase();
    try {
      setSavingCurrency(true);
      await saveCurrency(currency);
      Alert.alert('Saved', `Currency set to ${currency}.`);
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSavingCurrency(false);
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
  const closeWalletEditor = () => setWalletEditor({ mode: 'closed' });

  const confirmDeleteWallet = (wallet: Wallet) => {
    void (async () => {
      try {
        const balance = await getWalletBalance(wallet.id);
        if (balance !== 0) {
          Alert.alert(
            'Cannot delete wallet',
            `Clear "${wallet.name}" balance to zero first.`,
          );
          return;
        }
      } catch (error) {
        Alert.alert('Could not delete', error instanceof Error ? error.message : 'Try again.');
        return;
      }

      Alert.alert(
        'Delete wallet?',
        `"${wallet.name}" will be removed. Its entries move to Main.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              void (async () => {
                try {
                  await removeWallet(wallet.id);
                  closeWalletEditor();
                } catch (error) {
                  Alert.alert(
                    'Cannot delete wallet',
                    error instanceof Error ? error.message : 'Try again.',
                  );
                }
              })();
            },
          },
        ],
      );
    })();
  };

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
      title="Budgets"
      subtitle="Wallets, limits, currency, and backup"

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
      <View className="gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
        <Text className="text-base font-semibold text-emerald-950">Income this month</Text>
        <Text className="text-2xl font-bold text-emerald-950">
          {formatMoney(monthIncome, settings.currency)}
        </Text>
        <Text className="text-sm leading-5 text-emerald-900">
          Add each paycheck or payment from Home → Add income (same idea as expenses).
        </Text>
        <Pressable
          onPress={() => navigation.navigate('Add', { tab: 'income' })}
          accessibilityRole="button"
          accessibilityLabel="Add income"
          className="mt-1 min-h-11 items-center justify-center rounded-xl bg-emerald-800 py-3"
        >
          <Text className="font-semibold text-white">Add income</Text>
        </Pressable>
      </View>

      <View className="gap-3">
        <View className="flex-row items-end justify-between gap-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-stone-900">1. Wallets</Text>
            <Text className="mt-1 text-sm text-stone-500">
              Main is overall truth. Extra wallets connect to Main.
            </Text>
          </View>
          <Pressable
            onPress={() => setWalletEditor({ mode: 'add' })}
            accessibilityRole="button"
            accessibilityLabel="Add wallet"
            className="min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 py-2"
          >
            <Text className="text-sm font-semibold text-white">Add</Text>
          </Pressable>
        </View>
        {wallets.map((wallet) => {
          const isMain = wallet.is_main === 1;
          return (
            <Pressable
              key={wallet.id}
              onPress={() => {
                if (isMain) {
                  Alert.alert('Main wallet', 'Main is overall truth. Its name cannot be changed.');
                  return;
                }
                setWalletEditor({ mode: 'edit', wallet });
              }}
              accessibilityRole="button"
              accessibilityLabel={isMain ? 'Main wallet' : `Edit ${wallet.name}`}
              className="rounded-2xl bg-white px-4 py-4 active:bg-stone-50"
            >
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-stone-900">{wallet.name}</Text>
                  <Text className="mt-1 text-xs text-stone-500">
                    {isMain ? 'Overall · locked' : 'Connected to Main'}
                  </Text>
                </View>
                <Text className="text-sm font-medium text-stone-500">
                  {isMain ? 'Locked' : 'Edit'}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View className="gap-3 rounded-2xl bg-white px-4 py-4">
        <Text className="text-base font-semibold text-stone-900">2. Currency</Text>

        <Text className="text-sm leading-5 text-stone-500">
          Choose how money amounts are shown in the app.
        </Text>
        <Text
          className={`text-sm font-medium ${currencyError ? 'text-rose-700' : 'text-stone-700'}`}
        >
          Currency code
        </Text>
        <TextInput
          className={inputClassName(!!currencyError)}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={3}
          value={currencyText}
          onChangeText={(text) => {
            setCurrencyText(text);
            if (currencyError) setCurrencyError(undefined);
          }}
          editable
          showSoftInputOnFocus
          accessibilityLabel="Currency"
          placeholder="PKR"
        />
        <FieldError message={currencyError} />
        <Pressable
          onPress={() => void saveCurrencyOnly()}
          disabled={savingCurrency}
          accessibilityRole="button"
          accessibilityLabel="Save currency"
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">
            {savingCurrency ? 'Saving…' : 'Save currency'}
          </Text>
        </Pressable>
      </View>

      <View className="gap-3 rounded-2xl bg-white px-4 py-4">
        <Text className="text-base font-semibold text-stone-900">App lock</Text>
        <Text className="text-sm leading-5 text-stone-500">
          Lock with your phone fingerprint, face, PIN, or pattern. The app locks as soon as you leave
          it.
        </Text>
        <Pressable
          onPress={() => {
            void (async () => {
              try {
                setBusyLock(true);
                if (!settings.appLockEnabled) {
                  const available = await canUseDeviceLock();
                  if (!available) {
                    Alert.alert(
                      'Phone lock needed',
                      'Set a PIN, pattern, fingerprint, or face lock in phone settings first.',
                    );
                    return;
                  }
                }
                const ok = await promptDeviceUnlock(
                  settings.appLockEnabled ? 'Turn off app lock' : 'Turn on app lock',
                );
                if (!ok) return;
                await saveAppLockEnabled(!settings.appLockEnabled);
              } catch (error) {
                Alert.alert(
                  'Could not update lock',
                  error instanceof Error ? error.message : 'Try again.',
                );
              } finally {
                setBusyLock(false);
              }
            })();
          }}
          disabled={busyLock}
          accessibilityRole="button"
          accessibilityLabel={settings.appLockEnabled ? 'Turn off app lock' : 'Turn on app lock'}
          className="min-h-11 items-center justify-center rounded-xl bg-stone-900 py-3"
        >
          <Text className="font-semibold text-white">
            {busyLock
              ? 'Waiting…'
              : settings.appLockEnabled
                ? 'Turn off app lock'
                : 'Turn on app lock'}
          </Text>
        </Pressable>
        <Text className="text-xs text-stone-500">
          {settings.appLockEnabled ? 'App lock is on' : 'App lock is off'}
        </Text>
      </View>

      <View className="gap-3">
        <View className="flex-row items-end justify-between gap-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-stone-900">3. Category limits</Text>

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
                  <View className={`flex-1 ${category.parent_id != null ? 'pl-3' : ''}`}>
                    <Text className="text-base font-semibold text-stone-900">
                      {categoryDisplayName(category, categories)}
                    </Text>
                    <Text className="mt-1 text-xs text-stone-500">
                      {CATEGORY_TYPE_LABELS[category.type as CategoryType]}
                      {category.parent_id != null ? ' · child' : ''}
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
        categories={categories}
        currency={settings.currency}
        initial={
          editor.mode === 'edit'
            ? {
                id: editor.category.id,
                name: editor.category.name,
                type: editor.category.type,
                budget: String(editor.category.budget_amount),
                parentId: editor.category.parent_id,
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
              parentId: values.parentId,
            });
            return;
          }
          await addCategory(values);
        }}
        onDelete={editor.mode === 'edit' ? () => confirmDelete(editor.category) : undefined}
      />

      <WalletFormModal
        visible={walletEditor.mode !== 'closed'}
        mode={walletEditor.mode === 'edit' ? 'edit' : 'add'}
        initialName={walletEditor.mode === 'edit' ? walletEditor.wallet.name : ''}
        onClose={closeWalletEditor}
        onSubmit={async (name) => {
          if (walletEditor.mode === 'edit') {
            await editWallet(walletEditor.wallet.id, name);
            return;
          }
          await addWallet(name);
        }}
        canDelete={extraWallets(wallets).length > 1}
        onDelete={
          walletEditor.mode === 'edit' && extraWallets(wallets).length > 1
            ? () => confirmDeleteWallet(walletEditor.wallet)
            : undefined
        }
      />
    </Screen>
  );
}
