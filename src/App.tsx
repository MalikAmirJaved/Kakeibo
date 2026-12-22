import '@/global.css';
import { AppLockScreen } from '@/components/AppLockScreen';
import { WalletFormModal } from '@/components/WalletFormModal';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppStore } from '@/store/useAppStore';
import { extraWallets } from '@/utils/wallets';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AppState, Image, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const {
    ready,
    loading,
    error,
    init,
    wallets,
    addWallet,
    setSelectedWalletId,
    settings,
  } = useAppStore();
  const needsExtraWallet = ready && extraWallets(wallets).length === 0;
  const [locked, setLocked] = useState(false);
  const didApplyLaunchLock = useRef(false);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (ready || error) {
      void SplashScreen.hideAsync();
    }
  }, [ready, error]);

  useEffect(() => {
    if (!ready) return;
    if (!settings.appLockEnabled) {
      setLocked(false);
      didApplyLaunchLock.current = true;
      return;
    }
    if (!didApplyLaunchLock.current) {
      didApplyLaunchLock.current = true;
      setLocked(true);
    }
  }, [ready, settings.appLockEnabled]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'background' && settings.appLockEnabled) {
        setLocked(true);
      }
    });
    return () => sub.remove();
  }, [settings.appLockEnabled]);

  if (error) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-white px-6">
          <Text className="text-center text-lg font-semibold text-stone-900">Could not start</Text>
          <Text className="mt-2 text-center text-sm text-stone-600">{error}</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  if (!ready || loading) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-white">
          <Image
            source={require('../assets/splash-icon.png')}
            style={{ width: 120, height: 120, borderRadius: 24 }}
            accessibilityLabel="Kakeibo logo"
          />
          <Text className="mt-4 text-2xl font-bold text-stone-900">Kakeibo</Text>
          <StatusBar style="dark" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (locked && settings.appLockEnabled) {
    return (
      <SafeAreaProvider>
        <AppLockScreen onUnlocked={() => setLocked(false)} />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootNavigator />
        <WalletFormModal
          visible={needsExtraWallet}
          mode="add"
          closable={false}
          onClose={() => undefined}
          onSubmit={async (name) => {
            const id = await addWallet(name);
            await setSelectedWalletId(id);
          }}
        />
        <StatusBar style="dark" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
