import type { AdminMetrics, AdminUser, AdminWorkshop } from '../domain/entities';
import { supabase, unwrap } from './supabaseClient';

export async function getMetrics(): Promise<AdminMetrics | null> {
  return unwrap(await supabase.rpc('admin_metrics')) as AdminMetrics | null;
}
export async function listWorkshops(): Promise<AdminWorkshop[]> {
  return (unwrap(await supabase.rpc('admin_list_workshops')) as AdminWorkshop[]) ?? [];
}
export async function listUsers(): Promise<AdminUser[]> {
  return (unwrap(await supabase.rpc('admin_list_users')) as AdminUser[]) ?? [];
}
export async function setWorkshopStatus(id: string, status: string): Promise<void> {
  unwrap(await supabase.rpc('admin_set_workshop_status', { p_id: id, p_status: status }));
}
export async function setUserStatus(id: string, status: string): Promise<void> {
  unwrap(await supabase.rpc('admin_set_user_status', { p_id: id, p_status: status }));
}
