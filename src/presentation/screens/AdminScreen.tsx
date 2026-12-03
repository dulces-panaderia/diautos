import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Text, View } from 'react-native';
import { loadDashboard, setUserStatus, setWorkshopStatus } from '../../application/services/adminService';
import { useSession } from '../../application/session/SessionProvider';
import type { AdminMetrics, AdminUser, AdminWorkshop } from '../../domain/entities';
import { Badge, Body, Button, Card, ErrorText, H1, H2, Loading, Row, Screen } from '../components/ui';
import { colors } from '../theme';
import { confirmAction } from '../utils/confirmAction';

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: 10, borderWidth: 1, borderColor: colors.line, padding: 14 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: colors.ink }}>{value}</Text>
      <Text style={{ color: colors.steel }}>{label}</Text>
    </View>
  );
}

export default function AdminScreen() {
  const { signOut } = useSession();
  const [m, setM] = useState<AdminMetrics | null>(null);
  const [ws, setWs] = useState<AdminWorkshop[]>([]);
  const [us, setUs] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await loadDashboard();
      setM(d.metrics);
      setWs(d.workshops);
      setUs(d.users);
    } catch (e: any) {
      setError(e.message);
    }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function change(action: () => Promise<void>) {
    try {
      await action();
    } catch (e: any) {
      setError(e.message);
    }
    load();
  }

  function toggleWorkshop(w: AdminWorkshop) {
    const next = w.status === 'active' ? 'suspended' : 'active';
    confirmAction(`${next === 'suspended' ? 'Dar de baja' : 'Reactivar'} el taller “${w.name}”?`, () => change(() => setWorkshopStatus(w.id, next)));
  }
  function toggleUser(u: AdminUser) {
    const next = u.status === 'active' ? 'suspended' : 'active';
    confirmAction(`${next === 'suspended' ? 'Suspender' : 'Reactivar'} a ${u.email}?`, () => change(() => setUserStatus(u.user_id, next)));
  }

  return (
    <Screen>
      <H1>Panel global</H1>
      <Body muted>Solo ves cantidades y estados. Los datos de cada taller (clientes, vehículos, diagnósticos) no son accesibles desde acá.</Body>
      <ErrorText>{error}</ErrorText>
      {!m && !error && <Loading />}
      {m && (
        <Row style={{ flexWrap: 'wrap', alignItems: 'stretch' }}>
          <Stat label="Talleres activos" value={m.workshops_active} />
          <Stat label="Talleres totales" value={m.workshops_total} />
          <Stat label="Usuarios activos (7 días)" value={m.users_active_7d} />
          <Stat label="Usuarios totales" value={m.users_total} />
          <Stat label="Diagnósticos (7 días)" value={m.diagnoses_7d} />
          <Stat label="Fallas confirmadas" value={m.confirmed_total} />
        </Row>
      )}
      <H2>Talleres</H2>
      {ws.map((w) => (
        <Card key={w.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ flex: 1, fontWeight: '800', fontSize: 16, color: colors.ink }}>{w.name}</Text>
            <Badge tone={w.status === 'active' ? 'ok' : 'danger'} label={w.status === 'active' ? 'Activo' : 'De baja'} />
          </Row>
          <Body muted>{w.members} usuarios · {w.diagnoses} diagnósticos · alta {new Date(w.created_at).toLocaleDateString('es-AR')}</Body>
          <Button small variant={w.status === 'active' ? 'danger' : 'secondary'} title={w.status === 'active' ? 'Dar de baja' : 'Reactivar'} onPress={() => toggleWorkshop(w)} />
        </Card>
      ))}
      <H2>Usuarios</H2>
      {us.map((u) => (
        <Card key={u.user_id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ flex: 1, fontWeight: '700', color: colors.ink }}>{u.full_name ?? u.email}</Text>
            <Badge tone={u.status === 'active' ? 'ok' : 'danger'} label={u.status === 'active' ? 'Activo' : 'Suspendido'} />
          </Row>
          <Body muted>{u.email}{u.workshop_name ? ` · ${u.workshop_name}` : ''}</Body>
          <Body muted>Última actividad: {u.last_seen_at ? new Date(u.last_seen_at).toLocaleDateString('es-AR') : 'nunca'}</Body>
          <Button small variant={u.status === 'active' ? 'danger' : 'secondary'} title={u.status === 'active' ? 'Suspender' : 'Reactivar'} onPress={() => toggleUser(u)} />
        </Card>
      ))}
      <Button variant="secondary" title="Cerrar sesión" onPress={signOut} />
    </Screen>
  );
}
