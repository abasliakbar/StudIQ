import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../services/supabase.ts';
import { hasSupabaseSessionHash, isSupabaseAuthCallback } from '../utils/authRouting.ts';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  signUp: (fullName: string, email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateProfileMetadata: (profile: { displayName: string; contactEmail: string; academicFocus: string; weeklyGoal: number }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const authEventObserved = useRef(false);

  const cleanSessionHash = () => {
    if (typeof window === 'undefined' || !hasSupabaseSessionHash(window.location.hash)) return;
    window.history.replaceState(window.history.state, document.title, `${window.location.pathname}${window.location.search}`);
  };

  useEffect(() => {
    let active = true;
    const callbackPending = typeof window !== 'undefined'
      && isSupabaseAuthCallback(window.location.search, window.location.hash);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, nextSession) => {
      if (active) {
        // Do not let an older INITIAL_SESSION snapshot replace a newer SIGNED_IN event.
        if (event === 'INITIAL_SESSION' && authEventObserved.current) return;
        setSession(nextSession);
        if (nextSession) cleanSessionHash();
        if (event !== 'INITIAL_SESSION') authEventObserved.current = true;
        // A null INITIAL_SESSION can arrive while a PKCE/hash callback is still being handled.
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED'
          || (event === 'INITIAL_SESSION' && (!callbackPending || nextSession !== null))) {
          setLoading(false);
        }
      }
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) console.error('Unable to restore Supabase session', error);
      if (!authEventObserved.current) {
        setSession(data.session);
        if (data.session) cleanSessionHash();
      }
      setLoading(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    loading,
    configured: isSupabaseConfigured,
    signUp: async (fullName, email, password) => {
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { data: { full_name: fullName.trim() }, emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      return { needsEmailConfirmation: !data.session };
    },
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    signInWithGoogle: async () => {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
      if (error) throw error;
    },
    signOut: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    sendPasswordReset: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
      if (error) throw error;
    },
    updatePassword: async (password) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    },
    updateProfileMetadata: async (profile) => {
      const { error } = await supabase.auth.updateUser({ data: { studiq_profile: profile } });
      if (error) throw error;
    },
  }), [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
