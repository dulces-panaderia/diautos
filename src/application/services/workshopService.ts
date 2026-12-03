import * as workshopRepository from '../../data/workshopRepository';
import type { TeamMember } from '../../domain/entities';

export const getTeam = (): Promise<TeamMember[]> => workshopRepository.getTeam();
export const addMechanic = (email: string): Promise<void> => workshopRepository.addMechanic(email);
export const removeMechanic = (userId: string): Promise<void> => workshopRepository.removeMechanic(userId);
