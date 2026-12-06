import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
export const supabaseAuthOptions = {
  flowType: 'implicit',
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
} as const;

// Keep module import safe when local environment values have not been supplied.
export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseKey || 'missing-publishable-key',
  { auth: supabaseAuthOptions },
);
