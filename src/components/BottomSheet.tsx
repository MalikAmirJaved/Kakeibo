import { useAppStore } from '@/store/useAppStore';

import { ReactNode, useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  right?: ReactNode;
  closable?: boolean;
};

export function BottomSheet({ title, subtitle, onClose, children, right, closable = true }: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const refresh = useAppStore((state) => state.refresh);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  const sheetMaxHeight = Math.round(windowHeight * 0.88) - (Platform.OS === 'android' ? keyboardHeight : 0);

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        onPress={closable ? onClose : undefined}
        style={styles.backdrop}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[
          styles.sheetWrap,
          Platform.OS === 'android' ? { marginBottom: keyboardHeight } : null,
        ]}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, 16),
              maxHeight: Math.max(sheetMaxHeight, 240),
            },
          ]}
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
            {right ??
              (closable ? (
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  className="rounded-lg bg-white px-3 py-2"
                >
                  <Text className="text-sm font-medium text-stone-800">Close</Text>
                </Pressable>
              ) : null)}
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />
            }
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
    width: '100%',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%',
    elevation: 8,
    overflow: 'hidden',
  },
  scroll: {
    flexGrow: 0,
  },
  content: {
    gap: 16,
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexGrow: 0,
  },
});
