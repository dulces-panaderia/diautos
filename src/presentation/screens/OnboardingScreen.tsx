import { useState } from 'react';
import { createWorkshop } from '../../application/services/authService';
import { useSession } from '../../application/session/SessionProvider';
import { Body, Button, ErrorText, Field, H1, Screen } from '../components/ui';

export default function OnboardingScreen() {
  const { refresh, signOut } = useSession();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setError(null);
    setBusy(true);
    try {
      await createWorkshop(name);
      await refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <H1>Creá tu taller</H1>
      <Body muted>Tus clientes, vehículos y diagnósticos quedan separados de los de otros talleres. Si trabajás en un taller que ya usa la app, pedile al dueño que te sume con tu email y volvé a entrar.</Body>
      <Field label="Nombre del taller" value={name} onChangeText={setName} autoCapitalize="words" onSubmitEditing={create} />
      <ErrorText>{error}</ErrorText>
      <Button title="Crear taller" onPress={create} loading={busy} />
      <Button variant="secondary" title="Actualizar (ya me sumaron)" onPress={refresh} />
      <Button variant="secondary" title="Salir" onPress={signOut} />
    </Screen>
  );
}
