import * as adminRepository from '../../data/adminRepository';
import type { AdminMetrics, AdminUser, AdminWorkshop } from '../../domain/entities';

export async function loadDashboard(): Promise<{ metrics: AdminMetrics | null; workshops: AdminWorkshop[]; users: AdminUser[] }> {
  const [metrics, workshops, users] = await Promise.all([adminRepository.getMetrics(), adminRepository.listWorkshops(), adminRepository.listUsers()]);
  return { metrics, workshops, users };
}

export const setWorkshopStatus = (id: string, status: string): Promise<void> => adminRepository.setWorkshopStatus(id, status);
export const setUserStatus = (id: string, status: string): Promise<void> => adminRepository.setUserStatus(id, status);
