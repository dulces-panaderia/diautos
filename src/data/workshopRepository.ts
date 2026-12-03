import type { TeamMember } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

export async function getTeam(): Promise<TeamMember[]> {
  return (unwrap(await supabase.rpc('workshop_team')) as TeamMember[]) ?? [];
}

export async function addMechanic(email: string): Promise<void> {
  unwrap(await supabase.rpc('add_mechanic', { p_email: email }));
}

export async function removeMechanic(userId: string): Promise<void> {
  unwrap(await supabase.rpc('remove_mechanic', { p_user: userId }));
}
