import { Text, View } from 'react-native';

type Props = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: Props) {
  return (
    <View className="items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white px-4 py-10">
      <Text className="text-base font-semibold text-stone-800">{title}</Text>
      <Text className="mt-1 text-center text-sm text-stone-500">{message}</Text>
    </View>
  );
}
