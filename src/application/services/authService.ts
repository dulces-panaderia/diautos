import * as authRepository from '../../data/authRepository';
import { configOk } from '../../data/supabaseClient';

export type AuthMode = 'in' | 'up';

/** Ingresa o crea la cuenta. Devuelve un aviso (o null). Lanza Error con mensaje listo para mostrar. */
export async function authenticate(mode: AuthMode, f: { name: string; email: string; password: string }): Promise<{ info: string | null }> {
  if (!configOk) throw new Error('Falta configurar EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY (ver README).');
  if (!f.email.trim() || f.password.length < 6) throw new Error('Ingresá tu email y una contraseña de al menos 6 caracteres.');
  try {
    if (mode === 'in') {
      await authRepository.signIn(f.email.trim(), f.password);
      return { info: null };
    }
    const hasSession = await authRepository.signUp(f.email.trim(), f.password, f.name.trim());
    return { info: hasSession ? null : 'Cuenta creada. Revisá tu email para confirmarla y después ingresá.' };
  } catch (e: any) {
    throw new Error(e.message === 'Invalid login credentials' ? 'Email o contraseña incorrectos.' : e.message);
  }
}

export async function createWorkshop(name: string): Promise<void> {
  if (name.trim().length < 2) throw new Error('Poné el nombre de tu taller.');
  await authRepository.createWorkshop(name);
}

export const signOut = authRepository.signOut;
