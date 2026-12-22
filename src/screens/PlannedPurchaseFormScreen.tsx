import { BottomSheet } from '@/components/BottomSheet';
import { DateTimePickerField } from '@/components/DateTimePickerField';
import { FieldError } from '@/components/FieldError';
import { amountInputClassName, inputClassName } from '@/components/formStyles';
import {
  createPlannedPurchase,
  deletePlannedPurchase,
  getPlannedPurchaseById,
  updatePlannedPurchase,
} from '@/db/plannedPurchases';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import { normalizeDateTime, toDateTime } from '@/utils/dates';
import { sanitizeMoneyInput } from '@/utils/money';
import { validateAmount, validateDateTime, validateRequired } from '@/utils/validation';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, Pressable, Text, TextInput, View } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'PlannedPurchaseForm'>;

type FormValues = {
  name: string;
  amount: string;
  note: string;
  date: string;
};

export function PlannedPurchaseFormScreen({ navigation, route }: Props) {
  const purchaseId = route.params?.purchaseId;
  const isEdit = purchaseId != null;
  const { settings } = useAppStore();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const close = () => navigation.goBack();

  const { control, handleSubmit, reset, formState } = useForm<FormValues>({
    defaultValues: {
      name: '',
      amount: '',
      note: '',
      date: toDateTime(),
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const { errors } = formState;

  useEffect(() => {
    if (purchaseId == null) return;
    let active = true;
    (async () => {
      try {
        const row = await getPlannedPurchaseById(purchaseId);
        if (!active) return;
        if (!row) {
          Alert.alert('Not found', 'This planned purchase was deleted.');
          navigation.goBack();
          return;
        }
        reset({
          name: row.name,
          amount: String(row.amount),
          note: row.note ?? '',
          date: normalizeDateTime(row.date),
        });
      } catch (error) {
        if (!active) return;
        Alert.alert(
          'Error',
          error instanceof Error ? error.message : 'Could not load planned purchase.',
        );
        navigation.goBack();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [purchaseId, navigation, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim() || toDateTime());
    try {
      setSaving(true);
      if (isEdit && purchaseId != null) {
        await updatePlannedPurchase({
          id: purchaseId,
          name: values.name,
          amount,
          date,
          note: values.note,
        });
      } else {
        await createPlannedPurchase({
          name: values.name,
          amount,
          date,
          note: values.note,
        });
      }
      close();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });

  const onDelete = () => {
    if (purchaseId == null) return;
    Alert.alert('Delete planned purchase?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            await deletePlannedPurchase(purchaseId);
            close();
          })();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <BottomSheet title={isEdit ? 'Edit planned purchase' : 'Add planned purchase'} onClose={close}>
        <View className="items-center py-10">
          <ActivityIndicator size="large" color="#1c1917" />
        </View>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet
      title={isEdit ? 'Edit planned purchase' : 'Add planned purchase'}
      subtitle={`Amounts in ${settings.currency}`}
      onClose={close}
    >
      <View className="gap-2">
        <Text className={`text-sm font-medium ${errors.name ? 'text-rose-700' : 'text-stone-700'}`}>
          Name
        </Text>
        <Controller
          control={control}
          name="name"
          rules={{ validate: (value) => validateRequired(value, 'Name') }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className={inputClassName(!!errors.name)}
              placeholder="e.g. Winter jacket"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              accessibilityLabel="Planned purchase name"
            />
          )}
        />
        <FieldError message={errors.name?.message} />
      </View>

      <View className="gap-2">
        <Text className={`text-sm font-medium ${errors.amount ? 'text-rose-700' : 'text-stone-700'}`}>
          Price
        </Text>
        <Controller
          control={control}
          name="amount"
          rules={{ validate: validateAmount }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              className={amountInputClassName(!!errors.amount)}
              keyboardType="decimal-pad"
              placeholder="0"
              value={value}
              onChangeText={(text) => onChange(sanitizeMoneyInput(text))}
              onBlur={onBlur}
              accessibilityLabel="Planned purchase price"
            />
          )}
        />
        <FieldError message={errors.amount?.message} />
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
              placeholder="e.g. Buy after payday"
              value={value}
              onChangeText={onChange}
              accessibilityLabel="Planned purchase note"
            />
          )}
        />
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={saving || formState.isSubmitting}
        accessibilityRole="button"
        accessibilityLabel={isEdit ? 'Save planned purchase' : 'Add planned purchase'}
        className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4 active:bg-stone-800"
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save planned purchase'}
        </Text>
      </Pressable>

      {isEdit ? (
        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete planned purchase"
          className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
        >
          <Text className="text-base font-semibold text-rose-700">Delete planned purchase</Text>
        </Pressable>
      ) : null}
    </BottomSheet>
  );
}
