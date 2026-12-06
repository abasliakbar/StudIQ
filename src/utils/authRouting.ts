export type AuthRouteState = 'loading' | 'authenticated' | 'unauthenticated';
export type AuthRouteDecision = 'loading' | 'show-auth' | 'show-app' | 'redirect-login' | 'redirect-app';

export function resolveAuthRoute(state: AuthRouteState, isAuthPage: boolean): AuthRouteDecision {
  if (state === 'loading') return 'loading';
  if (state === 'authenticated') return isAuthPage ? 'redirect-app' : 'show-app';
  return isAuthPage ? 'show-auth' : 'redirect-login';
}

export function isRecoveryRedirect(search: string, hash: string): boolean {
  return new URLSearchParams(search).get('type') === 'recovery'
    || new URLSearchParams(hash.replace(/^#/, '')).get('type') === 'recovery';
}

/** Supabase must finish exchanging these callback credentials before auth routing settles. */
export function isSupabaseAuthCallback(search: string, hash: string): boolean {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return query.has('code') || query.has('error')
    || fragment.has('access_token') || fragment.has('refresh_token') || fragment.has('error');
}

export function hasSupabaseSessionHash(hash: string): boolean {
  const fragment = new URLSearchParams(hash.replace(/^#/, ''));
  return fragment.has('access_token') || fragment.has('refresh_token');
}
