import { useNavigation } from '@react-navigation/native';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean;
  right?: ReactNode;
};

export function Screen({ title, subtitle, children, scroll = true, right }: Props) {
  const navigation = useNavigation();
  const showBack = navigation.canGoBack();

  const body = scroll ? (
    <ScrollView
      style={styles.body}
      contentContainerStyle={styles.bodyContent}
      className="flex-1"
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={styles.body} className="flex-1 gap-4 px-4 pb-4 pt-2">
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.root} className="flex-1 bg-stone-100" edges={['top']}>
      <View className="gap-2 px-4 pb-2 pt-3">
        {showBack ? (
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            className="self-start py-1"
          >
            <Text className="text-base font-medium text-stone-700">← Back</Text>
          </Pressable>
        ) : null}
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text className="text-2xl font-bold text-stone-900">{title}</Text>
            {subtitle ? <Text className="text-sm text-stone-500">{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      </View>
      {body}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f5f5f4',
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    gap: 16,
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 8,
  },
});
