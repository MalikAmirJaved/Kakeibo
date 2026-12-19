import '@/global.css';
import { APP_NAME, APP_TAGLINE } from '@/constants/app';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

export default function App() {
  return (
    <View className="flex-1 items-center justify-center bg-stone-100 px-6">
      <Text className="mb-2 text-center text-3xl font-bold text-stone-900">Hello World</Text>
      <Text className="text-center text-lg text-stone-600">
        {APP_NAME} — {APP_TAGLINE} (Uniwind OK)
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}
