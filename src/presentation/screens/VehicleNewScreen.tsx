import { useState } from 'react';
import { useRouter } from 'expo-router';
import { registerVehicle } from '../../application/services/vehicleService';
import { useSession } from '../../application/session/SessionProvider';
import type { VehicleForm } from '../../domain/rules';
import { Button, ErrorText, Field, H2, Screen } from '../components/ui';

export default function VehicleNewScreen() {
  const router = useRouter();
  const { ctx } = useSession();
  const [f, setF] = useState<VehicleForm>({ plate: '', make: '', model: '', year: '', engine: '', customer: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof VehicleForm) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  async function save() {
    setError(null);
    setBusy(true);
    try {
      const id = await registerVehicle(f, ctx);
      router.replace(`/vehicle/${id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <H2>Vehículo</H2>
      <Field label="Patente" value={f.plate} onChangeText={set('plate')} autoCapitalize="characters" />
      <Field label="Marca" value={f.make} onChangeText={set('make')} autoCapitalize="words" placeholder="Ej: Ford" />
      <Field label="Modelo" value={f.model} onChangeText={set('model')} autoCapitalize="words" placeholder="Ej: Fiesta" />
      <Field label="Año" value={f.year} onChangeText={set('year')} keyboardType="number-pad" />
      <Field label="Motor (opcional)" value={f.engine} onChangeText={set('engine')} placeholder="Ej: 1.6 16v" />
      <H2>Cliente (opcional)</H2>
      <Field label="Nombre" value={f.customer} onChangeText={set('customer')} autoCapitalize="words" />
      <Field label="Teléfono" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
      <ErrorText>{error}</ErrorText>
      <Button title="Guardar vehículo" onPress={save} loading={busy} />
    </Screen>
  );
}
