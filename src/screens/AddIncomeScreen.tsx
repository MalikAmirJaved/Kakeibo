import { BottomSheet } from '@/components/BottomSheet';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { isValidISODate, toISODate } from '@/utils/dates';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

const INCOME_SOURCES = ['Salary', 'Freelance', 'Gift', 'Other'];

type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function AddIncomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addIncome, settings } = useAppStore();
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, setValue, watch, reset, formState } = useForm<FormValues>({
    defaultValues: {
      amount: '',
      note: 'Salary',
      date: toISODate(),
    },
  });

  const note = watch('note');
  const close = () => navigation.goBack();

  const onSubmit = handleSubmit(async (values) => {
    const amount = Number(values.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    const date = values.date.trim() || toISODate();
    if (!isValidISODate(date)) {
      Alert.alert('Invalid date', 'Use a real date like 2026-12-19.');
      return;
    }

    try {
      setSaving(true);
      await addIncome({
        amount,
        note: values.note.trim() || 'Income',
        date,
      });
      reset({ amount: '', note: 'Salary', date: toISODate() });
      close();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });

  return (
    <BottomSheet
      title="Add income"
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
              placeholder="0"
              value={value}
              onChangeText={onChange}
              accessibilityLabel="Income amount"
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
              placeholder="e.g. December salary"
              value={value}
              onChangeText={onChange}
              accessibilityLabel="Income source"
            />
          )}
        />
      </View>

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Date (YYYY-MM-DD)</Text>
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
        accessibilityLabel="Save income"
        className="min-h-12 items-center justify-center rounded-2xl bg-emerald-800 py-4"
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : 'Save income'}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}
