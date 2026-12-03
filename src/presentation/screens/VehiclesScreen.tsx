import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { listVehicles } from '../../application/services/vehicleService';
import { filterVehicles } from '../../domain/rules';
import type { Vehicle } from '../../domain/entities';
import { Body, Button, Card, Empty, ErrorText, Field, H1, Loading, Screen } from '../components/ui';
import { colors } from '../theme';

export default function VehiclesScreen() {
  const router = useRouter();
  const [list, setList] = useState<Vehicle[] | null>(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      listVehicles().then(setList).catch((e) => setError(e.message));
    }, [])
  );

  const filtered = useMemo(() => filterVehicles(list ?? [], q, true), [list, q]);

  return (
    <Screen>
      <H1>Vehículos</H1>
      <Button title="Agregar vehículo" onPress={() => router.push('/vehicle/new')} />
      <Field label="Buscar por patente, marca o cliente" value={q} onChangeText={setQ} autoCapitalize="characters" />
      <ErrorText>{error}</ErrorText>
      {!list && !error && <Loading />}
      {list && filtered.length === 0 && <Empty>{q ? 'No hay vehículos con esa búsqueda.' : 'Todavía no cargaste vehículos.'}</Empty>}
      {filtered.map((v) => (
        <Card key={v.id} onPress={() => router.push(`/vehicle/${v.id}`)}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: colors.ink }}>{v.plate}</Text>
          <Body>{v.make} {v.model} {v.year ?? ''}</Body>
          {v.customers?.name ? <Body muted>{v.customers.name}</Body> : null}
        </Card>
      ))}
    </Screen>
  );
}
