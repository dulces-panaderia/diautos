import { useEffect, type ReactNode } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useSession } from '../../application/session/SessionProvider';
import { Loading } from '../components/ui';

/** Redirige según el estado: sin sesión → login; suspendido → blocked; sin taller → onboarding. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const { loading, session, ctx } = useSession();
  const segments = useSegments() as string[];
  const router = useRouter();
  const first = segments[0];

  useEffect(() => {
    if (loading) return;
    if (!session) {
      if (first !== 'login') router.replace('/login');
      return;
    }
    if (!ctx) return; // cargando el contexto
    const suspended = ctx.user_status === 'suspended' || ctx.workshop_status === 'suspended';
    if (suspended) {
      if (first !== 'blocked') router.replace('/blocked');
    } else if (!ctx.workshop_id && !ctx.is_admin) {
      if (first !== 'onboarding') router.replace('/onboarding');
    } else if (first === 'login' || first === 'blocked' || (first === 'onboarding' && ctx.workshop_id)) {
      router.replace('/');
    }
  }, [loading, session, ctx, first]);

  if (loading || (session && !ctx)) return <Loading />;
  return <>{children}</>;
}
