import { promptDeviceUnlock } from '@/utils/appLock';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, Image, Pressable, Text, View } from 'react-native';

type Props = {
  onUnlocked: () => void;
};

export function AppLockScreen({ onUnlocked }: Props) {
  const [busy, setBusy] = useState(false);
  const prompting = useRef(false);

  const unlock = useCallback(async () => {
    if (prompting.current) return;
    prompting.current = true;
    setBusy(true);
    try {
      const ok = await promptDeviceUnlock();
      if (ok) onUnlocked();
    } catch (error) {
      Alert.alert(
        'Could not unlock',
        error instanceof Error ? error.message : 'Try again.',
      );
    } finally {
      prompting.current = false;
      setBusy(false);
    }
  }, [onUnlocked]);

  useEffect(() => {
    if (AppState.currentState === 'active') {
      void unlock();
    }
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        void unlock();
      }
    });
    return () => sub.remove();
  }, [unlock]);

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Image
        source={require('../../assets/splash-icon.png')}
        style={{ width: 96, height: 96, borderRadius: 20 }}
        accessibilityLabel="Kakeibo logo"
      />
      <Text className="mt-4 text-2xl font-bold text-stone-900">Kakeibo is locked</Text>
      <Text className="mt-2 text-center text-sm leading-5 text-stone-500">
        Unlock with your phone fingerprint, face, PIN, or pattern.
      </Text>
      <Pressable
        onPress={() => void unlock()}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Unlock Kakeibo"
        className="mt-8 min-h-12 min-w-[180px] items-center justify-center rounded-2xl bg-stone-900 px-6 py-3"
      >
        <Text className="text-base font-semibold text-white">
          {busy ? 'Waiting…' : 'Unlock'}
        </Text>
      </Pressable>
    </View>
  );
}
