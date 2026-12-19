import { Pressable, Text, View } from 'react-native';

type Props = {
  title: string;
  subtitle: string;
  onPress: () => void;
  primary?: boolean;
};

export function HomeLink({ title, subtitle, onPress, primary = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      className={`rounded-2xl px-4 py-4 active:opacity-90 ${
        primary ? 'bg-stone-900' : 'border border-stone-200 bg-white'
      }`}
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className={`text-base font-semibold ${primary ? 'text-white' : 'text-stone-900'}`}>
            {title}
          </Text>
          <Text className={`mt-1 text-sm ${primary ? 'text-stone-300' : 'text-stone-500'}`}>
            {subtitle}
          </Text>
        </View>
        <Text className={`text-lg ${primary ? 'text-stone-300' : 'text-stone-400'}`}>→</Text>
      </View>
    </Pressable>
  );
}
