import { ReactNode } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean;
  right?: ReactNode;
};

export function Screen({ title, subtitle, children, scroll = true, right }: Props) {
  const body = scroll ? (
    <ScrollView className="flex-1" contentContainerClassName="gap-4 px-4 pb-8 pt-2">
      {children}
    </ScrollView>
  ) : (
    <View className="flex-1 gap-4 px-4 pb-4 pt-2">{children}</View>
  );

  return (
    <SafeAreaView className="flex-1 bg-stone-100" edges={['top']}>
      <View className="flex-row items-start justify-between gap-3 px-4 pb-2 pt-3">
        <View className="flex-1 gap-1">
          <Text className="text-2xl font-bold text-stone-900">{title}</Text>
          {subtitle ? <Text className="text-sm text-stone-500">{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {body}
    </SafeAreaView>
  );
}
