import { useAppStore } from '@/store/useAppStore';
import { promptDeviceUnlock } from '@/utils/appLock';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Pressable } from 'react-native';

type Props = {
  light?: boolean;
};

export function HideMoneyButton({ light = false }: Props) {
  const { settings, saveHideMoney } = useAppStore();
  const [busy, setBusy] = useState(false);
  const hidden = settings.hideMoney;

  const onPress = () => {
    void (async () => {
      if (!settings.appLockEnabled) {
        Alert.alert('First enable the app lock');
        return;
      }

      if (!hidden) {
        await saveHideMoney(true);
        return;
      }

      try {
        setBusy(true);
        const ok = await promptDeviceUnlock('Show money');
        if (ok) await saveHideMoney(false);
      } catch (error) {
        Alert.alert(
          'Could not show money',
          error instanceof Error ? error.message : 'Try again.',
        );
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Show money' : 'Hide money'}
      className={`h-11 w-11 items-center justify-center rounded-full ${
        light ? 'bg-stone-800' : 'bg-white'
      }`}
    >
      <Ionicons
        name={hidden ? 'eye-off-outline' : 'eye-outline'}
        size={22}
        color={light ? '#ffffff' : '#1c1917'}
      />
    </Pressable>
  );
}
