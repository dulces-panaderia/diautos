import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Text } from 'react-native';
import { addMechanic, getTeam, removeMechanic } from '../../application/services/workshopService';
import { useSession } from '../../application/session/SessionProvider';
import type { TeamMember } from '../../domain/entities';
import { Badge, Body, Button, Card, ErrorText, Field, H1, H2, Row, Screen } from '../components/ui';
import { colors } from '../theme';
import { confirmAction } from '../utils/confirmAction';

export default function TeamScreen() {
  const { ctx, signOut } = useSession();
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const owner = ctx?.role === 'owner';

  const load = useCallback(() => {
    getTeam().then(setTeam).catch(() => setTeam([]));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function add() {
    setError(null);
    if (!email.trim()) return;
    setBusy(true);
    try {
      await addMechanic(email);
      setEmail('');
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function remove(m: TeamMember) {
    confirmAction(`¿Quitar a ${m.full_name ?? m.email} del taller?`, async () => {
      try {
        await removeMechanic(m.user_id);
      } catch (e: any) {
        setError(e.message);
      }
      load();
    });
  }

  return (
    <Screen>
      <H1>{ctx?.workshop_name}</H1>
      <Body muted>{owner ? 'Sos el dueño de este taller.' : 'Sos mecánico en este taller.'}</Body>
      <H2>Equipo</H2>
      {team.map((m) => (
        <Card key={m.user_id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '800', fontSize: 16, color: colors.ink, flex: 1 }}>{m.full_name ?? m.email}</Text>
            <Badge tone={m.role === 'owner' ? 'warn' : 'neutral'} label={m.role === 'owner' ? 'Dueño' : 'Mecánico'} />
          </Row>
          <Body muted>{m.email}</Body>
          {owner && m.role === 'mechanic' && <Button small variant="secondary" title="Quitar del taller" onPress={() => remove(m)} />}
        </Card>
      ))}
      {owner && (
        <>
          <H2>Sumar un mecánico</H2>
          <Body muted>La persona tiene que crear su cuenta primero en la app; después la sumás con su email.</Body>
          <Field label="Email del mecánico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <ErrorText>{error}</ErrorText>
          <Button title="Sumar al taller" onPress={add} loading={busy} />
        </>
      )}
      <Button variant="secondary" title="Cerrar sesión" onPress={signOut} />
    </Screen>
  );
}
