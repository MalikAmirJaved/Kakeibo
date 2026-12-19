import { Pressable, Text, View } from 'react-native';

type Props = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, message, actionLabel, onAction }: Props) {
  return (
    <View className="items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-4 py-10">
      <Text className="text-base font-semibold text-stone-800">{title}</Text>
      <Text className="mt-1 text-center text-sm text-stone-500">{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          className="mt-4 min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 py-3"
        >
          <Text className="text-sm font-semibold text-white">{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
