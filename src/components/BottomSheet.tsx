import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  right?: ReactNode;
};

export function BottomSheet({ title, subtitle, onClose, children, right }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={onClose}
        style={styles.backdrop}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetWrap}
        pointerEvents="box-none"
      >
        <View
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
          className="bg-stone-100"
          pointerEvents="auto"
        >
          <View className="items-center pb-3 pt-2">
            <View className="h-1 w-10 rounded-full bg-stone-300" />
          </View>

          <View className="flex-row items-start justify-between gap-3 px-4 pb-3">
            <View className="flex-1 gap-1">
              <Text className="text-xl font-bold text-stone-900">{title}</Text>
              {subtitle ? <Text className="text-sm text-stone-500">{subtitle}</Text> : null}
            </View>
            {right ?? (
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close"
                className="rounded-lg bg-white px-3 py-2"
              >
                <Text className="text-sm font-medium text-stone-800">Close</Text>
              </Pressable>
            )}
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheetWrap: {
    maxHeight: '88%',
    width: '100%',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '100%',
    elevation: 8,
  },
  content: {
    gap: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
