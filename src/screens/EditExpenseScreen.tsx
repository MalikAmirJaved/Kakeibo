import { BottomSheet } from '@/components/BottomSheet';
import { CategoryPicker } from '@/components/CategoryPicker';
import { DateTimePickerField } from '@/components/DateTimePickerField';
import { FieldError } from '@/components/FieldError';
import { amountInputClassName, inputClassName } from '@/components/formStyles';
import { WalletPicker } from '@/components/WalletPicker';
import { getTransactionById } from '@/db/transactions';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { normalizeDateTime } from '@/utils/dates';
import { sanitizeMoneyInput } from '@/utils/money';
import { validateAmount, validateDateTime } from '@/utils/validation';
import { walletsForEntry } from '@/utils/wallets';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'EditExpense'>;

type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function EditExpenseScreen({ navigation, route }: Props) {
  const { transactionId } = route.params;
  const { categories, wallets, settings, updateExpense, removeExpense, addCategory } =
    useAppStore();

  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [categoryError, setCategoryError] = useState<string | undefined>();
  const [walletId, setWalletId] = useState<number | null>(null);
  const [walletError, setWalletError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);


  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: { amount: '', note: '', date: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const { errors } = formState;
  const close = () => navigation.goBack();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const row = await getTransactionById(transactionId);
        if (!active) return;
        if (!row || row.kind !== 'expense') {
          Alert.alert('Not found', 'This expense was deleted.');
          navigation.goBack();
          return;
        }
        setCategoryId(row.category_id);
        setWalletId(row.wallet_id);
        reset({
          amount: String(row.amount),
          note: row.note ?? '',
          date: normalizeDateTime(row.date),
        });
      } catch (error) {
        if (!active) return;
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not load expense.');
        navigation.goBack();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [transactionId, navigation, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (walletId == null) {
      setWalletError('Pick a wallet');
      return;
    }
    if (!categoryId) {
      setCategoryError('Pick a category');
      return;
    }
    setCategoryError(undefined);
    setWalletError(undefined);

    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim());

    try {
      setSaving(true);
      await updateExpense({
        id: transactionId,
        amount,
        categoryId,
        note: values.note,
        date,
        walletId,
      });
      close();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });


  const onDelete = () => {
    Alert.alert('Delete expense?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await removeExpense(transactionId);
            close();
          })();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <BottomSheet title="Edit expense" onClose={close}>
        <View className="items-center py-10">
          <ActivityIndicator size="large" color="#1c1917" />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      title="Edit expense"
      subtitle={`Amounts in ${settings.currency}`}
      onClose={close}
    >
      <View className="gap-2">
        <Text className={`text-sm font-medium ${errors.amount ? 'text-rose-700' : 'text-stone-700'}`}>
          Amount
        </Text>
        <Controller
          control={control}
          name="amount"
          rules={{ validate: validateAmount }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className={amountInputClassName(!!errors.amount)}
              keyboardType="decimal-pad"
              value={value}
              onChangeText={(text) => onChange(sanitizeMoneyInput(text))}
              onBlur={onBlur}
              editable
              showSoftInputOnFocus
              accessibilityLabel="Expense amount"
            />

          )}
        />
        <FieldError message={errors.amount?.message} />
      </View>

      <WalletPicker
        wallets={walletsForEntry(wallets, walletId)}
        value={walletId}
        error={walletError}
        onChange={(id) => {
          setWalletId(id);
          setWalletError(undefined);
        }}
      />

      <CategoryPicker
        categories={categories}
        value={categoryId}
        error={categoryError}
        currency={settings.currency}
        onChange={(id) => {
          setCategoryId(id);
          setCategoryError(undefined);
        }}
        onCreate={addCategory}
      />


      <Controller
        control={control}
        name="date"
        rules={{ validate: validateDateTime }}
        render={({ field: { onChange, value } }) => (
          <DateTimePickerField
            value={value}
            onChange={onChange}
            error={errors.date?.message}
          />
        )}
      />

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className={inputClassName()}
              value={value}
              onChangeText={onChange}
              accessibilityLabel="Expense note"
            />
          )}
        />
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={saving || formState.isSubmitting}
        accessibilityRole="button"
        accessibilityLabel="Save expense changes"
        className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4 active:bg-stone-800"
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : 'Save changes'}
        </Text>
      </Pressable>

      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel="Delete expense"
        className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
      >
        <Text className="text-base font-semibold text-rose-700">Delete expense</Text>
      </Pressable>
    </BottomSheet>
  );
}
