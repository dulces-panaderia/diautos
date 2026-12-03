import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { listRecentDiagnoses } from '../../application/services/diagnosisService';
import { useSession } from '../../application/session/SessionProvider';
import type { RecentDiagnosis } from '../../domain/entities';
import { Badge, Body, Button, Card, Empty, ErrorText, Gauge, H1, H2, Loading, Row, Screen } from '../components/ui';
import { colors } from '../theme';

export default function HomeScreen() {
  const router = useRouter();
  const { ctx } = useSession();
  const [items, setItems] = useState<RecentDiagnosis[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listRecentDiagnoses().then(setItems).catch((e) => setError(e.message));
    }, [])
  );

  return (
    <Screen>
      <H1>{ctx?.workshop_name}</H1>
      <Button title="Nuevo diagnóstico" onPress={() => router.push('/diagnose/new')} />
      <H2>Últimos diagnósticos</H2>
      <ErrorText>{error}</ErrorText>
      {!items && !error && <Loading />}
      {items && items.length === 0 && <Empty>Todavía no hay diagnósticos. Tocá “Nuevo diagnóstico” para hacer el primero.</Empty>}
      {items?.map((d) => {
        const top = d.ranking?.[0];
        return (
          <Card key={d.id} onPress={() => router.push(`/diagnose/${d.id}`)}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: colors.ink }}>{d.vehicles?.plate ?? '—'}</Text>
              {d.confirmed_fault_id ? <Badge tone="ok" label="Confirmado" /> : <Badge tone="warn" label="Sin confirmar" />}
            </Row>
            <Body muted>{d.vehicles ? `${d.vehicles.make} ${d.vehicles.model}` : ''} · {new Date(d.created_at).toLocaleDateString('es-AR')}</Body>
            {top ? (
              <View style={{ gap: 6 }}>
                <Body>{top.name}</Body>
                <Gauge value={top.probability} strong />
              </View>
            ) : (
              <Body muted>Sin resultados</Body>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
