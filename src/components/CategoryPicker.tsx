import { CategoryFormModal } from '@/components/CategoryFormModal';
import { FieldError } from '@/components/FieldError';
import { chipClassName } from '@/components/formStyles';
import type { Category, CategoryType } from '@/types';
import { categoryDisplayName } from '@/utils/categories';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = {
  categories: Category[];
  value: number | null;
  onChange: (id: number) => void;
  error?: string;
  currency: string;
  onCreate: (input: {
    name: string;
    type: CategoryType;
    budgetAmount: number;
    parentId?: number | null;
  }) => Promise<number>;
};

export function CategoryPicker({
  categories,
  value,
  onChange,
  error,
  currency,
  onCreate,
}: Props) {
  const [customOpen, setCustomOpen] = useState(false);

  return (
    <View className="gap-2">
      <Text className={`text-sm font-medium ${error ? 'text-rose-700' : 'text-stone-700'}`}>
        Category
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {categories.map((category) => {
          const selected = category.id === value;
          const label = categoryDisplayName(category, categories);
          return (
            <Pressable
              key={category.id}
              onPress={() => onChange(category.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              className={chipClassName(selected, !!error)}
            >
              <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                {label}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          onPress={() => setCustomOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Add custom category"
          className="rounded-full border border-dashed border-stone-400 bg-white px-3 py-2"
        >
          <Text className="text-sm font-semibold text-stone-700">+ Custom</Text>
        </Pressable>
      </View>
      <FieldError message={error} />

      <CategoryFormModal
        visible={customOpen}
        mode="add"
        categories={categories}
        currency={currency}
        defaultParentId={value}
        requireParent
        onClose={() => setCustomOpen(false)}
        onSubmit={async (values) => {
          const id = await onCreate(values);
          onChange(id);
        }}
      />
    </View>
  );
}
