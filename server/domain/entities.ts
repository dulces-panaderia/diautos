/** Entidades del negocio que el caso de uso necesita conocer. */

export type Identity = { userId: string; workshopId: string };

export type VehicleSummary = { id: string; make: string; model: string; year: number | null };
