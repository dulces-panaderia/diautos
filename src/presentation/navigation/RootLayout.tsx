import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SessionProvider } from '../../application/session/SessionProvider';
import { colors } from '../theme';
import { AuthGuard } from './AuthGuard';

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <AuthGuard>
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.header },
              headerTintColor: colors.ink,
              headerTitleStyle: { fontWeight: '700' },
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
            <Stack.Screen name="blocked" options={{ headerShown: false }} />
            <Stack.Screen name="vehicle/new" options={{ title: 'Nuevo vehículo' }} />
            <Stack.Screen name="vehicle/[id]" options={{ title: 'Vehículo' }} />
            <Stack.Screen name="diagnose/new" options={{ title: 'Nuevo diagnóstico' }} />
            <Stack.Screen name="diagnose/[id]" options={{ title: 'Diagnóstico' }} />
          </Stack>
        </View>
      </AuthGuard>
    </SessionProvider>
  );
}
