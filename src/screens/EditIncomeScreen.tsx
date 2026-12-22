import { BottomSheet } from '@/components/BottomSheet';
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

type Props = NativeStackScreenProps<RootStackParamList, 'EditIncome'>;

type FormValues = {
  amount: string;
  source: string;
  note: string;
  date: string;
};

export function EditIncomeScreen({ navigation, route }: Props) {
  const { transactionId } = route.params;
  const { wallets, incomeSources, settings, updateIncome, removeTransaction } = useAppStore();
  const [walletId, setWalletId] = useState<number | null>(null);
  const [walletError, setWalletError] = useState<string | undefined>();
  const [sourceError, setSourceError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, reset, setValue, watch, formState } = useForm<FormValues>({
    defaultValues: { amount: '', source: '', note: '', date: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const source = watch('source');
  const { errors } = formState;
  const close = () => navigation.goBack();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const row = await getTransactionById(transactionId);
        if (!active) return;
        if (!row || row.kind !== 'income') {
          Alert.alert('Not found', 'This income entry was deleted.');
          navigation.goBack();
          return;
        }
        setWalletId(row.wallet_id);
        reset({
          amount: String(row.amount),
          source: row.income_source || row.note || '',
          note: row.income_source ? row.note ?? '' : '',
          date: normalizeDateTime(row.date),
        });
      } catch (error) {
        if (!active) return;
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not load income.');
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
    if (!values.source.trim()) {
      setSourceError('Where from is required');
      return;
    }
    setWalletError(undefined);
    setSourceError(undefined);

    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim());

    try {
      setSaving(true);
      await updateIncome({
        id: transactionId,
        amount,
        incomeSource: values.source.trim(),
        note: values.note.trim(),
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
    Alert.alert('Delete income?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await removeTransaction(transactionId);
            close();
          })();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <BottomSheet title="Edit income" onClose={close}>
        <View className="items-center py-10">
          <ActivityIndicator size="large" color="#1c1917" />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      title="Edit income"
      subtitle={`Money you received · ${settings.currency}`}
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
              accessibilityLabel="Income amount"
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

      <View className="gap-2">
        <Text className={`text-sm font-medium ${sourceError ? 'text-rose-700' : 'text-stone-700'}`}>
          Where from?
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {incomeSources.map((item) => {
            const selected = source.trim().toLowerCase() === item.name.toLowerCase();
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  setValue('source', item.name);
                  setSourceError(undefined);
                }}
                className={`rounded-full px-3 py-2 ${selected ? 'bg-emerald-800' : 'border border-stone-300 bg-white'}`}
              >
                <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                  {item.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Controller
          control={control}
          name="source"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className={inputClassName(!!sourceError)}
              placeholder="Or type a new source"
              value={value}
              onChangeText={(text) => {
                onChange(text);
                if (sourceError) setSourceError(undefined);
              }}
              accessibilityLabel="Income source"
            />
          )}
        />
        <FieldError message={sourceError} />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className={inputClassName()}
              placeholder="e.g. December paycheck"
              value={value}
              onChangeText={onChange}
              accessibilityLabel="Income note"
            />
          )}
        />
      </View>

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

      <Pressable
        onPress={onSubmit}
        disabled={saving || formState.isSubmitting}
        accessibilityRole="button"
        accessibilityLabel="Save income changes"
        className="min-h-12 items-center justify-center rounded-2xl bg-emerald-800 py-4"
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : 'Save changes'}
        </Text>
      </Pressable>

      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel="Delete income"
        className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
      >
        <Text className="text-base font-semibold text-rose-700">Delete income</Text>
      </Pressable>
    </BottomSheet>
  );
}
