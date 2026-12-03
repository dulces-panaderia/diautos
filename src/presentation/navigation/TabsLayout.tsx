import type { ComponentProps } from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import { colors } from '../theme';
import { useSession } from '../../application/session/SessionProvider';

export default function TabsLayout() {
  const { ctx } = useSession();
  const hasWs = Boolean(ctx?.workshop_id);
  const icon = (name: ComponentProps<typeof Ionicons>['name']) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: colors.header, borderTopColor: colors.line, height: 60, paddingBottom: 6 },
        tabBarActiveTintColor: colors.amber,
        tabBarInactiveTintColor: colors.steel,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: icon('speedometer-outline'), href: hasWs ? undefined : null }} />
      <Tabs.Screen name="vehicles" options={{ title: 'Vehículos', tabBarIcon: icon('car-outline'), href: hasWs ? undefined : null }} />
      <Tabs.Screen name="team" options={{ title: 'Taller', tabBarIcon: icon('construct-outline'), href: hasWs ? undefined : null }} />
      <Tabs.Screen name="admin" options={{ title: 'Admin', tabBarIcon: icon('shield-checkmark-outline'), href: ctx?.is_admin ? undefined : null }} />
    </Tabs>
  );
}
