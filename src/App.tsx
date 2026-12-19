import '@/global.css';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppStore } from '@/store/useAppStore';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const { ready, loading, error, init } = useAppStore();

  useEffect(() => {
    void init();
  }, [init]);

  if (error) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-stone-100 px-6">
          <Text className="text-center text-lg font-semibold text-stone-900">Could not start</Text>
          <Text className="mt-2 text-center text-sm text-stone-600">{error}</Text>
        </View>
      </SafeAreaProvider>
    );
  }

  if (!ready || loading) {
    return (
      <SafeAreaProvider>
        <View className="flex-1 items-center justify-center bg-stone-100">
          <ActivityIndicator size="large" color="#1c1917" />
          <Text className="mt-3 text-sm text-stone-500">Loading Kakeibo…</Text>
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

