import { Screen } from '@/components/Screen';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { isValidISODate, toISODate } from '@/utils/dates';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';



type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function AddExpenseScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { categories, addExpense, settings } = useAppStore();
  const [categoryId, setCategoryId] = useState<number | null>(categories[0]?.id ?? null);
  const [saving, setSaving] = useState(false);


  useEffect(() => {
    if (categoryId == null && categories[0]) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);


  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: {
      amount: '',
      note: '',
      date: toISODate(),
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const amount = Number(values.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    if (!categoryId) {
      Alert.alert('Pick a category', 'Choose where this expense belongs.');
      return;
    }
    const date = values.date.trim() || toISODate();
    if (!isValidISODate(date)) {
      Alert.alert('Invalid date', 'Use a real date like 2026-12-19.');
      return;
    }

    try {
      setSaving(true);
      await addExpense({
        amount,
        categoryId,
        note: values.note,
        date,
      });
      reset({ amount: '', note: '', date: toISODate() });
      navigation.goBack();
    } catch (error) {

      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });


  return (
    <Screen
      title="Add expense"
      subtitle={`Amounts in ${settings.currency}`}
      scroll={false}
      right={
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Close"
          className="rounded-lg bg-white px-3 py-2"
        >
          <Text className="text-sm font-medium text-stone-800">Close</Text>
        </Pressable>
      }
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 16, paddingBottom: 32 }}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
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
                accessibilityLabel="Expense amount"
              />
            )}
          />
        </View>

        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Category</Text>
          <View className="flex-row flex-wrap gap-2">
            {categories.map((category) => {
              const selected = category.id === categoryId;
              return (
                <Pressable
                  key={category.id}
                  onPress={() => setCategoryId(category.id)}
                  className={`rounded-full px-3 py-2 ${selected ? 'bg-stone-900' : 'bg-white border border-stone-300'}`}
                >
                  <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                    {category.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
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

        <View className="gap-2">
          <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
          <Controller
            control={control}
            name="note"
            render={({ field: { onChange, value } }) => (
              <TextInput
                className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900"
                placeholder="What was this for?"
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
          accessibilityLabel="Save expense"
          className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4 active:bg-stone-800"
        >
          <Text className="text-base font-semibold text-white">
            {saving ? 'Saving…' : 'Save expense'}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

