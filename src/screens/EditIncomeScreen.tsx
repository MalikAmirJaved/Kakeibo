import { BottomSheet } from '@/components/BottomSheet';
import { getTransactionById } from '@/db/transactions';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { isValidDateTime, normalizeDateTime } from '@/utils/dates';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

const INCOME_SOURCES = ['Salary', 'Freelance', 'Gift', 'Other'];

type Props = NativeStackScreenProps<RootStackParamList, 'EditIncome'>;

type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function EditIncomeScreen({ navigation, route }: Props) {
  const { transactionId } = route.params;
  const { settings, updateIncome, removeTransaction } = useAppStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, reset, setValue, watch, formState } = useForm<FormValues>({
    defaultValues: { amount: '', note: '', date: '' },
  });

  const note = watch('note');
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
        reset({
          amount: String(row.amount),
          note: row.note ?? '',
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
    const amount = Number(values.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    const date = normalizeDateTime(values.date.trim());
    if (!isValidDateTime(date)) {
      Alert.alert('Invalid date & time', 'Use a format like 2026-12-21 14:30.');
      return;
    }

    try {
      setSaving(true);
      await updateIncome({
        id: transactionId,
        amount,
        note: values.note.trim() || 'Income',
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
        <Text className="text-sm font-medium text-stone-700">Amount</Text>
        <Controller
          control={control}
          name="amount"
          rules={{ required: true }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-lg text-stone-900"
              keyboardType="decimal-pad"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Where from?</Text>
        <View className="flex-row flex-wrap gap-2">
          {INCOME_SOURCES.map((source) => {
            const selected = note === source;
            return (
              <Pressable
                key={source}
                onPress={() => setValue('note', source)}
                className={`rounded-full px-3 py-2 ${selected ? 'bg-emerald-800' : 'border border-stone-300 bg-white'}`}
              >
                <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                  {source}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Date & time (YYYY-MM-DD HH:mm)</Text>

        <Controller
          control={control}
          name="date"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
      </View>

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
