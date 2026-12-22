import { CATEGORY_TYPE_LABELS } from '@/constants/categories';
import { useDisplayMoney } from '@/hooks/useDisplayMoney';
import type { CategoryType } from '@/types';
import { Text, View } from 'react-native';

const TYPE_BAR_COLORS: Record<CategoryType, string> = {
  needs: '#166534',
  wants: '#c2410c',
  culture: '#2563eb',
  unexpected: '#7c2d12',
};

export type SpendBarRow = {
  type: CategoryType;
  spent: number;
};

type Props = {
  rows: SpendBarRow[];
  currency: string;
};

export function SpendBarChart({ rows }: Props) {
  const { money } = useDisplayMoney();
  const max = Math.max(...rows.map((row) => row.spent), 0);

  if (max <= 0) {
    return null;
  }

  return (
    <View className="gap-3 rounded-2xl bg-white px-4 py-4">
      <Text className="text-base font-semibold text-stone-900">Spend by type</Text>
      {rows.map((row) => {
        const widthPct = Math.max(4, Math.round((row.spent / max) * 100));
        return (
          <View key={row.type} className="gap-1">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-stone-800">
                {CATEGORY_TYPE_LABELS[row.type]}
              </Text>
              <Text className="text-sm text-stone-600">{money(row.spent)}</Text>
            </View>
            <View className="h-3 overflow-hidden rounded-full bg-stone-100">
              <View
                style={{
                  width: `${widthPct}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: TYPE_BAR_COLORS[row.type],
                }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}
