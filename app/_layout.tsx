import { AlertProvider } from '@/template';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/contexts/AuthContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <AlertProvider>
      <SafeAreaProvider>
        <AuthProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="admin/index" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="game/battle" options={{ animation: 'slide_from_right', headerShown: false }} />
            <Stack.Screen name="game/tutorial" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="game/multiplayer" options={{ animation: 'slide_from_right', headerShown: false }} />
          </Stack>
        </AuthProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
