import { Screen } from '@/components/Screen';
import { getTransactionById } from '@/db/transactions';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { isValidISODate } from '@/utils/dates';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';


type Props = NativeStackScreenProps<RootStackParamList, 'EditExpense'>;

type FormValues = {
  amount: string;
  note: string;
  date: string;
};

export function EditExpenseScreen({ navigation, route }: Props) {
  const { transactionId } = route.params;
  const { categories, settings, updateExpense, removeExpense } = useAppStore();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: { amount: '', note: '', date: '' },
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const row = await getTransactionById(transactionId);
        if (!active) return;
        if (!row) {
          Alert.alert('Not found', 'This expense was deleted.');
          navigation.goBack();
          return;
        }
        setCategoryId(row.category_id);
        reset({
          amount: String(row.amount),
          note: row.note ?? '',
          date: row.date,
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
    const amount = Number(values.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than zero.');
      return;
    }
    if (!categoryId) {
      Alert.alert('Pick a category', 'Choose where this expense belongs.');
      return;
    }
    const date = values.date.trim();
    if (!isValidISODate(date)) {
      Alert.alert('Invalid date', 'Use a real date like 2026-12-19.');
      return;
    }

    try {
      setSaving(true);
      await updateExpense({
        id: transactionId,
        amount,
        categoryId,
        note: values.note,
        date,
      });
      navigation.goBack();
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
            navigation.goBack();
          })();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-stone-100">
        <ActivityIndicator size="large" color="#1c1917" />
      </View>
    );
  }

  return (
    <Screen
      title="Edit expense"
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
                value={value}
                onChangeText={onChange}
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
                  className={`rounded-full px-3 py-2 ${selected ? 'bg-stone-900' : 'border border-stone-300 bg-white'}`}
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

      </ScrollView>
    </Screen>
  );
}
