import { BottomSheet } from '@/components/BottomSheet';
import { FieldError } from '@/components/FieldError';
import { inputClassName } from '@/components/formStyles';
import { CATEGORY_TYPE_HINTS, CATEGORY_TYPE_LABELS } from '@/constants/categories';
import type { CategoryType } from '@/types';
import { validateNonNegativeNumber, validateRequired } from '@/utils/validation';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';

const TYPE_OPTIONS: CategoryType[] = ['needs', 'wants', 'culture', 'unexpected'];

export type CategoryFormValues = {
  name: string;
  type: CategoryType;
  budgetAmount: number;
};

type Props = {
  visible: boolean;
  mode: 'add' | 'edit';
  initial?: {
    name: string;
    type: CategoryType;
    budget: string;
  };
  currency: string;
  onClose: () => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onDelete?: () => void;
};

type FieldErrors = {
  name?: string;
  budget?: string;
};

export function CategoryFormModal({
  visible,
  mode,
  initial,
  currency,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('needs');
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(initial?.name ?? '');
    setType(initial?.type ?? 'needs');
    setBudget(initial?.budget ?? '');
    setErrors({});
    setSaving(false);
  }, [visible, initial]);

  const save = async () => {
    const nameResult = validateRequired(name, 'Name');
    const budgetResult = validateNonNegativeNumber(budget, 'Monthly limit');
    const nextErrors: FieldErrors = {};
    if (nameResult !== true) nextErrors.name = nameResult;
    if (budgetResult !== true) nextErrors.budget = budgetResult;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      setSaving(true);
      await onSubmit({
        name: name.trim(),
        type,
        budgetAmount: Number(budget),
      });
      onClose();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1">
        <BottomSheet
          title={mode === 'add' ? 'New category' : 'Edit category'}
          subtitle={`Monthly limit in ${currency}`}
          onClose={onClose}
        >
          <View className="gap-2">
            <Text className={`text-sm font-medium ${errors.name ? 'text-rose-700' : 'text-stone-700'}`}>
              Name
            </Text>
            <TextInput
              className={inputClassName(!!errors.name)}
              placeholder="e.g. Groceries"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              editable
              showSoftInputOnFocus
              accessibilityLabel="Category name"
            />
            <FieldError message={errors.name} />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Type</Text>
            <Text className="text-xs text-stone-500">{CATEGORY_TYPE_HINTS[type]}</Text>
            <View className="flex-row flex-wrap gap-2">
              {TYPE_OPTIONS.map((option) => {
                const selected = type === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setType(option)}
                    className={`rounded-full px-3 py-2 ${selected ? 'bg-stone-900' : 'border border-stone-300 bg-white'}`}
                  >
                    <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                      {CATEGORY_TYPE_LABELS[option]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-2">
            <Text
              className={`text-sm font-medium ${errors.budget ? 'text-rose-700' : 'text-stone-700'}`}
            >
              Monthly limit
            </Text>
            <TextInput
              className={inputClassName(!!errors.budget)}
              keyboardType="decimal-pad"
              placeholder="0"
              value={budget}
              onChangeText={(text) => {
                setBudget(text);
                if (errors.budget) setErrors((prev) => ({ ...prev, budget: undefined }));
              }}
              editable
              showSoftInputOnFocus
              accessibilityLabel="Monthly limit"
            />
            <FieldError message={errors.budget} />
          </View>

          <Pressable
            onPress={() => void save()}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={mode === 'add' ? 'Add category' : 'Save category'}
            className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4"
          >
            <Text className="text-base font-semibold text-white">
              {saving ? 'Saving…' : mode === 'add' ? 'Add category' : 'Save changes'}
            </Text>
          </Pressable>

          {mode === 'edit' && onDelete ? (
            <Pressable
              onPress={onDelete}
              accessibilityRole="button"
              accessibilityLabel="Delete category"
              className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
            >
              <Text className="text-base font-semibold text-rose-700">Delete category</Text>
            </Pressable>
          ) : null}
        </BottomSheet>
      </View>
    </Modal>
  );
}
