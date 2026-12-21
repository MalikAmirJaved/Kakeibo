import { BottomSheet } from '@/components/BottomSheet';
import { DateTimePickerField } from '@/components/DateTimePickerField';
import { FieldError } from '@/components/FieldError';
import { amountInputClassName, chipClassName, inputClassName } from '@/components/formStyles';
import { getTransactionById } from '@/db/transactions';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { normalizeDateTime } from '@/utils/dates';
import { validateAmount, validateDateTime } from '@/utils/validation';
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
  const { categories, settings, updateExpense, removeExpense } = useAppStore();
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [categoryError, setCategoryError] = useState<string | undefined>();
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
        if (!row || row.kind === 'income') {
          Alert.alert('Not found', 'This expense was deleted.');
          navigation.goBack();
          return;
        }
        setCategoryId(row.category_id);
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
    if (!categoryId) {
      setCategoryError('Pick a category');
      return;
    }
    setCategoryError(undefined);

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
              onChangeText={onChange}
              onBlur={onBlur}
              editable
              showSoftInputOnFocus
              accessibilityLabel="Expense amount"
            />
          )}
        />
        <FieldError message={errors.amount?.message} />
      </View>

      <View className="gap-2">
        <Text className={`text-sm font-medium ${categoryError ? 'text-rose-700' : 'text-stone-700'}`}>
          Category
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {categories.map((category) => {
            const selected = category.id === categoryId;
            return (
              <Pressable
                key={category.id}
                onPress={() => {
                  setCategoryId(category.id);
                  setCategoryError(undefined);
                }}
                className={chipClassName(selected, !!categoryError)}
              >
                <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <FieldError message={categoryError} />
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
