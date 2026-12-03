import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const configOk = Boolean(url && anon);

export const supabase = createClient(url || 'http://localhost', anon || 'missing', {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

/** Error de acceso a datos: conserva el código de Postgres (ej. 23505 = duplicado). */
export class DataError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'DataError';
  }
}

/** Devuelve `data` o lanza DataError si Supabase respondió con error. */
export function unwrap<T = any>(res: { data: unknown; error: { message: string; code?: string } | null }): T | null {
  if (res.error) throw new DataError(res.error.message, res.error.code);
  return res.data as T | null;
}
