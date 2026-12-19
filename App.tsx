import { APP_NAME, APP_TAGLINE } from '@/constants/app';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello World</Text>
      <Text style={styles.subtitle}>
        {APP_NAME} — {APP_TAGLINE}
      </Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f4ef',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1c1917',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#57534e',
    textAlign: 'center',
  },
});
