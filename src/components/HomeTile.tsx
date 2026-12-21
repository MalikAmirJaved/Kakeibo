import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

type Props = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  accent?: 'default' | 'income';
};

export function HomeTile({ title, subtitle, icon, onPress, accent = 'default' }: Props) {
  const isIncome = accent === 'income';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      className={`min-h-[112px] flex-1 rounded-2xl border px-3.5 py-3.5 active:opacity-90 ${
        isIncome ? 'border-emerald-200 bg-emerald-50' : 'border-stone-200 bg-white'
      }`}
    >
      <View
        className={`mb-3 h-9 w-9 items-center justify-center rounded-xl ${
          isIncome ? 'bg-emerald-800' : 'bg-stone-900'
        }`}
      >
        <Ionicons name={icon} size={18} color="#ffffff" />
      </View>
      <Text
        className={`text-[15px] font-semibold leading-5 ${isIncome ? 'text-emerald-950' : 'text-stone-900'}`}
        numberOfLines={2}
      >
        {title}
      </Text>
      <Text
        className={`mt-1 text-xs leading-4 ${isIncome ? 'text-emerald-800' : 'text-stone-500'}`}
        numberOfLines={2}
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}
