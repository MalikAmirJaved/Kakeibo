import '@/global.css';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppStore } from '@/store/useAppStore';
import { NavigationContainer } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

export default function App() {
  const { ready, loading, error, init } = useAppStore();

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    if (ready || error) {
      void SplashScreen.hideAsync();
    }
  }, [ready, error]);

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

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootNavigator />
        <StatusBar style="dark" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

