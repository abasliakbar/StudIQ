export type AuthProvider = 'email' | 'google';

export interface AuthSessionPreview {
  isAuthenticated: false;
  providerMode: 'local-only';
  supabaseConfigured: false;
}

export interface SignInFormValues {
  email: string;
  password: string;
}

export interface SignUpFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordFormValues {
  email: string;
}
