import { useState } from 'react';
import { View } from 'react-native';
import { authenticate, type AuthMode } from '../../application/services/authService';
import { Body, Button, ErrorText, Field, H1, Screen } from '../components/ui';
import { colors } from '../theme';

export default function LoginScreen() {
  const [mode, setMode] = useState<AuthMode>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const r = await authenticate(mode, { name, email, password });
      setInfo(r.info);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ height: 40 }} />
      <H1>Diautos</H1>
      <Body muted>Cargá el código de falla y los síntomas. Te mostramos las causas más probables y cómo confirmarlas.</Body>
      <View style={{ height: 8 }} />
      {mode === 'up' && <Field label="Tu nombre" value={name} onChangeText={setName} autoCapitalize="words" />}
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      {info && <Body style={{ color: colors.ok }}>{info}</Body>}
      <Button title={mode === 'in' ? 'Ingresar' : 'Crear cuenta'} onPress={submit} loading={busy} />
      <Button variant="secondary" title={mode === 'in' ? 'Crear una cuenta nueva' : 'Ya tengo cuenta'} onPress={() => { setMode(mode === 'in' ? 'up' : 'in'); setError(null); }} />
    </Screen>
  );
}
