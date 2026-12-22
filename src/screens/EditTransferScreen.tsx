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
import { extraWallets, nextOtherWalletId } from '@/utils/wallets';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'EditTransfer'>;

type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function EditTransferScreen({ navigation, route }: Props) {
  const { transactionId } = route.params;
  const { wallets, settings, updateTransfer, removeTransaction } = useAppStore();
  const transferWallets = extraWallets(wallets);
  const [fromWalletId, setFromWalletId] = useState<number | null>(null);
  const [toWalletId, setToWalletId] = useState<number | null>(null);
  const [fromError, setFromError] = useState<string | undefined>();
  const [toError, setToError] = useState<string | undefined>();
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
        if (!row || row.kind !== 'transfer') {
          Alert.alert('Not found', 'This transfer was deleted.');
          navigation.goBack();
          return;
        }
        setFromWalletId(row.wallet_id);
        setToWalletId(row.to_wallet_id);
        reset({
          amount: String(row.amount),
          note: row.note ?? '',
          date: normalizeDateTime(row.date),
        });
      } catch (error) {
        if (!active) return;
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not load transfer.');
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
    let valid = true;
    if (fromWalletId == null || !transferWallets.some((wallet) => wallet.id === fromWalletId)) {
      setFromError('Pick a wallet');
      valid = false;
    }
    if (toWalletId == null || !transferWallets.some((wallet) => wallet.id === toWalletId)) {
      setToError('Pick a wallet');
      valid = false;
    }
    if (fromWalletId != null && toWalletId != null && fromWalletId === toWalletId) {
      setToError('Pick a different wallet');
      valid = false;
    }
    if (!valid) return;
    setFromError(undefined);
    setToError(undefined);

    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim());

    try {
      setSaving(true);
      await updateTransfer({
        id: transactionId,
        amount,
        fromWalletId: fromWalletId!,
        toWalletId: toWalletId!,
        note: values.note,
        date,
      });
      close();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });

  const onDelete = () => {
    Alert.alert('Delete transfer?', 'This cannot be undone.', [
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
      <BottomSheet title="Edit transfer" onClose={close}>
        <View className="items-center py-10">
          <ActivityIndicator size="large" color="#1c1917" />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      title="Edit transfer"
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
              accessibilityLabel="Transfer amount"
            />
          )}
        />
        <FieldError message={errors.amount?.message} />
      </View>

      <WalletPicker
        wallets={transferWallets}
        value={fromWalletId}
        error={fromError}
        label="From"
        onChange={(id) => {
          setFromWalletId(id);
          setFromError(undefined);
          if (toWalletId === id) {
            setToWalletId(nextOtherWalletId(transferWallets, toWalletId, id));
            setToError(undefined);
          }
        }}
      />

      <WalletPicker
        wallets={transferWallets}
        value={toWalletId}
        error={toError}
        label="To"
        onChange={(id) => {
          setToWalletId(id);
          setToError(undefined);
          if (fromWalletId === id) {
            setFromWalletId(nextOtherWalletId(transferWallets, fromWalletId, id));
            setFromError(undefined);
          }
        }}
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
              accessibilityLabel="Transfer note"
            />
          )}
        />
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={saving || formState.isSubmitting}
        accessibilityRole="button"
        accessibilityLabel="Save transfer changes"
        className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4 active:bg-stone-800"
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : 'Save changes'}
        </Text>
      </Pressable>

      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel="Delete transfer"
        className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
      >
        <Text className="text-base font-semibold text-rose-700">Delete transfer</Text>
      </Pressable>
    </BottomSheet>
  );
}
