import { BottomSheet } from '@/components/BottomSheet';
import { FieldError } from '@/components/FieldError';
import { chipClassName, inputClassName } from '@/components/formStyles';
import { CATEGORY_TYPE_HINTS, CATEGORY_TYPE_LABELS } from '@/constants/categories';
import type { Category, CategoryType } from '@/types';
import { parentCategoryOptions } from '@/utils/categories';
import { validateNonNegativeNumber, validateRequired } from '@/utils/validation';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';

const TYPE_OPTIONS: CategoryType[] = ['needs', 'wants', 'culture', 'unexpected'];

export type CategoryFormValues = {
  name: string;
  type: CategoryType;
  budgetAmount: number;
  parentId: number | null;
};

type Props = {
  visible: boolean;
  mode: 'add' | 'edit';
  categories: Category[];
  /** Pre-select parent when opening from a selected category. */
  defaultParentId?: number | null;
  /** When true, parent must be chosen (used from expense + Custom). */
  requireParent?: boolean;
  initial?: {
    name: string;
    type: CategoryType;
    budget: string;
    parentId: number | null;
    id?: number;
  };
  currency: string;
  onClose: () => void;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onDelete?: () => void;
};

type FieldErrors = {
  name?: string;
  budget?: string;
  parent?: string;
};

export function CategoryFormModal({
  visible,
  mode,
  categories,
  defaultParentId = null,
  requireParent = false,
  initial,
  currency,
  onClose,
  onSubmit,
  onDelete,
}: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<CategoryType>('needs');
  const [budget, setBudget] = useState('');
  const [parentId, setParentId] = useState<number | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const parents = useMemo(
    () => parentCategoryOptions(categories, initial?.id),
    [categories, initial?.id],
  );

  const selectedParent = parents.find((item) => item.id === parentId) ?? null;

  useEffect(() => {
    if (!visible) return;
    setName(initial?.name ?? '');
    setType(initial?.type ?? 'needs');
    setBudget(initial?.budget ?? '');

    let nextParent: number | null =
      initial?.parentId !== undefined ? initial.parentId : null;
    if (initial?.parentId === undefined && defaultParentId != null) {
      const selected = categories.find((item) => item.id === defaultParentId);
      if (selected?.parent_id == null) nextParent = selected.id;
      else nextParent = selected?.parent_id ?? null;
    }
    setParentId(nextParent);
    if (nextParent != null) {
      const parent = categories.find((item) => item.id === nextParent);
      if (parent) setType(parent.type);
    }
    setErrors({});
    setSaving(false);
  }, [visible, initial, defaultParentId, categories]);


  const pickParent = (id: number | null) => {
    setParentId(id);
    if (errors.parent) setErrors((prev) => ({ ...prev, parent: undefined }));
    if (id == null) return;
    const parent = categories.find((item) => item.id === id);
    if (parent) setType(parent.type);
  };

  const save = async () => {
    const nameResult = validateRequired(name, 'Name');
    const budgetResult = validateNonNegativeNumber(budget, 'Monthly limit');
    const nextErrors: FieldErrors = {};
    if (nameResult !== true) nextErrors.name = nameResult;
    if (budgetResult !== true) nextErrors.budget = budgetResult;
    if (requireParent && parentId == null) {
      nextErrors.parent = 'Pick a parent category';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      setSaving(true);
      await onSubmit({
        name: name.trim(),
        type: selectedParent?.type ?? type,
        budgetAmount: Number(budget),
        parentId,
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
            <Text
              className={`text-sm font-medium ${errors.parent ? 'text-rose-700' : 'text-stone-700'}`}
            >
              Parent category{requireParent ? '' : ' (optional)'}
            </Text>
            <Text className="text-xs text-stone-500">
              Nest under an existing category, or keep top-level.
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {!requireParent ? (
                <Pressable
                  onPress={() => pickParent(null)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: parentId == null }}
                  className={chipClassName(parentId == null, !!errors.parent)}
                >
                  <Text className={`text-sm ${parentId == null ? 'text-white' : 'text-stone-800'}`}>
                    None
                  </Text>
                </Pressable>
              ) : null}
              {parents.map((parent) => {
                const selected = parent.id === parentId;
                return (
                  <Pressable
                    key={parent.id}
                    onPress={() => pickParent(parent.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={chipClassName(selected, !!errors.parent)}
                  >
                    <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                      {parent.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <FieldError message={errors.parent} />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Type</Text>
            <Text className="text-xs text-stone-500">
              {selectedParent
                ? `Taken from parent · ${CATEGORY_TYPE_HINTS[selectedParent.type]}`
                : CATEGORY_TYPE_HINTS[type]}
            </Text>
            {selectedParent ? (
              <View className="self-start rounded-full bg-stone-200 px-3 py-2">
                <Text className="text-sm font-medium text-stone-800">
                  {CATEGORY_TYPE_LABELS[selectedParent.type]}
                </Text>
              </View>
            ) : (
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
            )}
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
