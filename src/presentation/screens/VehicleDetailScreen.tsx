import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { listVehicleDiagnoses } from '../../application/services/diagnosisService';
import { getVehicle } from '../../application/services/vehicleService';
import type { Vehicle, VehicleDiagnosis } from '../../domain/entities';
import { Badge, Body, Button, Card, Empty, ErrorText, H1, H2, Loading, Row, Screen } from '../components/ui';
import { colors } from '../theme';

export default function VehicleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [v, setV] = useState<Vehicle | null>(null);
  const [ds, setDs] = useState<VehicleDiagnosis[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getVehicle(id).then(setV).catch((e) => setError(e.message));
      listVehicleDiagnoses(id).then(setDs).catch(() => setDs([]));
    }, [id])
  );

  if (error) return <Screen><ErrorText>{error}</ErrorText></Screen>;
  if (!v) return <Loading />;

  return (
    <Screen>
      <H1>{v.plate}</H1>
      <Body>{v.make} {v.model} {v.year ?? ''}{v.engine ? ` · ${v.engine}` : ''}</Body>
      {v.customers?.name ? <Body muted>Cliente: {v.customers.name}{v.customers.phone ? ` · ${v.customers.phone}` : ''}</Body> : null}
      <Button title="Nuevo diagnóstico" onPress={() => router.push(`/diagnose/new?vehicle=${v.id}`)} />
      <H2>Historial</H2>
      {!ds && <Loading />}
      {ds && ds.length === 0 && <Empty>Este vehículo todavía no tiene diagnósticos.</Empty>}
      {ds?.map((d) => (
        <Card key={d.id} onPress={() => router.push(`/diagnose/${d.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700', color: colors.ink }}>{new Date(d.created_at).toLocaleDateString('es-AR')}</Text>
            {d.confirmed_fault_id ? <Badge tone="ok" label="Confirmado" /> : <Badge tone="warn" label="Sin confirmar" />}
          </Row>
          <Body muted>{d.dtc_codes.length ? d.dtc_codes.join(', ') : 'Solo síntomas'}</Body>
          {d.ranking?.[0] && <Body>{d.ranking[0].name} ({d.ranking[0].probability}%)</Body>}
        </Card>
      ))}
    </Screen>
  );
}
