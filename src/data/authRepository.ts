import type { Session } from '@supabase/supabase-js';
import type { UserContext } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getAccessToken(): Promise<string | null> {
  return (await getSession())?.access_token ?? null;
}

export function onAuthChange(cb: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evt, s) => cb(s));
  return () => data.subscription.unsubscribe();
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Devuelve true si la cuenta quedó con sesión iniciada (sin confirmación de email pendiente). */
export async function signUp(email: string, password: string, fullName: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  if (error) throw error;
  return Boolean(data.session);
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function fetchContext(): Promise<UserContext | null> {
  return unwrap(await supabase.rpc('my_context')) as UserContext | null;
}

export async function touchActivity(): Promise<void> {
  await supabase.rpc('touch_activity');
}

export async function createWorkshop(name: string): Promise<void> {
  unwrap(await supabase.rpc('create_workshop', { p_name: name }));
}
