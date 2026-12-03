import { useSession } from '../../application/session/SessionProvider';
import { Body, Button, H1, Screen } from '../components/ui';

export default function BlockedScreen() {
  const { signOut, ctx } = useSession();
  return (
    <Screen>
      <H1>Acceso suspendido</H1>
      <Body>
        {ctx?.workshop_status === 'suspended' ? 'Tu taller fue dado de baja de la plataforma.' : 'Tu usuario fue suspendido.'} Si creés que es un error, contactá al administrador del sistema.
      </Body>
      <Button title="Salir" onPress={signOut} />
    </Screen>
  );
}
