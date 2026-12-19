import { Pressable, Text, View } from 'react-native';

type Props = {
  onPrev: () => void;
  onNext: () => void;
};

export function MonthPager({ onPrev, onNext }: Props) {
  return (
    <View className="flex-row gap-2">
      <Pressable
        onPress={onPrev}
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        className="min-h-11 items-center justify-center rounded-lg bg-white px-3 py-2"
      >
        <Text className="text-sm font-medium text-stone-800">Prev</Text>
      </Pressable>
      <Pressable
        onPress={onNext}
        accessibilityRole="button"
        accessibilityLabel="Next month"
        className="min-h-11 items-center justify-center rounded-lg bg-white px-3 py-2"
      >
        <Text className="text-sm font-medium text-stone-800">Next</Text>
      </Pressable>
    </View>
  );
}
