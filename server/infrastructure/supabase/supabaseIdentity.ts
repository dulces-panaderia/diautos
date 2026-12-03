import type { SupabaseClient } from '@supabase/supabase-js';
import type { Identity } from '../../domain/entities';
import { AppError } from '../../application/errors';
import type { IdentityPort } from '../../application/ports';

/** El JWT lo emite Supabase; se valida contra Supabase y se lee el taller del usuario. */
export class SupabaseIdentity implements IdentityPort {
  constructor(
    private readonly sb: SupabaseClient,
    private readonly token: string,
  ) {}

  async resolve(): Promise<Identity> {
    const { data: u, error } = await this.sb.auth.getUser(this.token);
    if (error || !u.user) throw new AppError(401, 'Sesión inválida');

    const { data: ctx } = await this.sb.rpc('my_context');
    if (!ctx?.workshop_id) throw new AppError(403, 'Todavía no pertenecés a un taller');
    if (ctx.user_status !== 'active' || ctx.workshop_status !== 'active') {
      throw new AppError(403, 'Tu cuenta o tu taller están suspendidos');
    }
    return { userId: u.user.id, workshopId: ctx.workshop_id };
  }
}
