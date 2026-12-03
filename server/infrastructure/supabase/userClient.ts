import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getConfig } from '../config';

/** Cliente de Supabase que actúa COMO el usuario (respeta RLS). Nunca usa la service key. */
export function createUserClient(token: string): SupabaseClient {
  const { supabaseUrl, supabaseAnonKey } = getConfig();
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Faltan SUPABASE_URL / SUPABASE_ANON_KEY en el servidor');
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
