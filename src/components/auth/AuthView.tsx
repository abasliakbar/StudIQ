import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import type { AuthScreen } from '../../types/study.ts';
import { TextField } from '../ui/FormField.tsx';
import { ProgressRing } from '../ui/ProgressRing.tsx';
import { StudIQLogo } from '../ui/StudIQLogo.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';

interface AuthViewProps {
  screen: AuthScreen;
  onChangeScreen: (screen: AuthScreen) => void;
  onBackToWorkspace: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthView({
  screen,
  onChangeScreen,
  onBackToWorkspace,
}: AuthViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { session, signUp, signIn, signInWithGoogle, sendPasswordReset, updatePassword, configured } = useAuth();

  useEffect(() => {
    if (session && screen !== 'update-password') onBackToWorkspace();
  }, [session, screen, onBackToWorkspace]);

  const switchScreen = (next: AuthScreen) => {
    setErrors({});
    setStatusMessage(null);
    setPassword('');
    setConfirmPassword('');
    onChangeScreen(next);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (screen === 'sign-up' && !fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    if (screen !== 'update-password') {
      if (!email.trim()) {
        nextErrors.email = 'Please enter your email address.';
      } else if (!EMAIL_RE.test(email.trim())) {
        nextErrors.email = 'Please enter a valid email address.';
      }
    }

    if (screen === 'sign-in' || screen === 'sign-up' || screen === 'update-password') {
      if (!password) {
        nextErrors.password = 'Please enter your password.';
      } else if ((screen === 'sign-up' || screen === 'update-password') && password.length < 8) {
        nextErrors.password = 'Password must be at least 8 characters.';
      }
    }

    if (screen === 'sign-up') {
      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);
    if (!validate()) return;
    if (!configured) { setErrors({ form: 'Supabase is not configured. Check VITE_SUPABASE_URL and either VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY.' }); return; }
    setBusy(true);
    try {
      if (screen === 'sign-up') {
        const result = await signUp(fullName, email.trim(), password);
        setStatusMessage(result.needsEmailConfirmation ? 'Account created. Check your email to confirm your address, then sign in.' : 'Your account is ready.');
      } else if (screen === 'sign-in') {
        await signIn(email.trim(), password);
      } else if (screen === 'forgot-password') {
        await sendPasswordReset(email.trim());
        setStatusMessage('If an account uses that email, a password reset link is on its way.');
      } else {
        await updatePassword(password);
        window.history.replaceState({}, document.title, window.location.pathname);
        setStatusMessage('Password updated. You can continue using StudIQ.');
        onBackToWorkspace();
      }
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Something went wrong. Please try again.' });
    } finally { setBusy(false); }
  };

  const handleGooglePreview = async () => {
    setErrors({});
    if (!configured) { setErrors({ form: 'Supabase is not configured. Check VITE_SUPABASE_URL and either VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY.' }); return; }
    setBusy(true);
    try { await signInWithGoogle(); } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Google sign-in could not start.' });
      setBusy(false);
    }
  };

  const titles: Record<AuthScreen, { heading: string; subheading: string }> = {
    'sign-in': {
      heading: 'Welcome back',
      subheading: 'Sign in to continue your streak.',
    },
    'sign-up': {
      heading: 'Create an account',
      subheading: 'Start organizing your coursework and daily focus.',
    },
    'forgot-password': {
      heading: 'Reset your password',
      subheading: 'Enter your email address to receive a reset link.',
    },
    'update-password': { heading: 'Choose a new password', subheading: 'Set a new password for your account.' },
  };

  const meta = titles[screen];

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-ground)] text-[var(--text-primary)] lg:flex-row">
      {/* Left Quiet Statement Panel (Desktop) */}
      <aside className="hidden flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] p-14 lg:flex lg:w-[44%] lg:max-w-[560px]">
        <div>
          <StudIQLogo size={22} />
        </div>

        <div className="mt-auto">
          <div className="mb-7">
            <ProgressRing value={40} size={56} label="40% of today done" />
          </div>
          <p className="max-w-[360px] text-[24px] font-medium leading-[32px] tracking-[-0.01em] text-[var(--text-primary)]">
            Less noise. One task at a time, every day.
          </p>
        </div>
      </aside>

      {/* Right Form Area */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="absolute left-6 top-6 right-6 flex items-center justify-between lg:left-10 lg:right-10">
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--border-hairline)] px-3 text-[13px] font-medium text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to workspace</span>
          </button>

          <div className="lg:hidden">
            <StudIQLogo size={20} />
          </div>
        </div>

        <div className="mt-10 w-full max-w-[360px] lg:mt-0">
          <h1 className="text-[24px] font-medium leading-[32px] tracking-[-0.01em] text-[var(--text-primary)]">
            {meta.heading}
          </h1>
          <p className="mt-1 font-normal text-[var(--text-sage)]">{meta.subheading}</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {screen === 'sign-up' ? (
              <TextField
                label="Full name"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                error={errors.fullName || null}
                placeholder="Alex Rivera"
              />
            ) : null}

            {screen !== 'update-password' ? <TextField
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email || null}
              placeholder="you@school.edu"
            /> : null}

            {screen === 'sign-in' || screen === 'sign-up' || screen === 'update-password' ? (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="text-[12px] font-medium text-[var(--text-sage)]"
                  >
                    Password{' '}
                    <span aria-hidden="true" className="text-[var(--status-danger)]">
                      *
                    </span>
                  </label>
                  {screen === 'sign-in' ? (
                    <button
                      type="button"
                      onClick={() => switchScreen('forgot-password')}
                      className="text-[13px] text-[var(--accent-mint)] transition-colors duration-150 hover:text-[var(--accent-mint-hover)]"
                    >
                      Forgot?
                    </button>
                  ) : null}
                </div>

                <div className="relative">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={screen === 'sign-in' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    aria-invalid={errors.password ? 'true' : undefined}
                    placeholder={
                      screen !== 'sign-in' ? 'At least 8 characters' : 'Your password'
                    }
                    className={`qf-inp pr-10 ${
                      errors.password ? '!border-[var(--status-danger)]' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[var(--text-sage)] hover:text-[var(--text-primary)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {errors.password ? (
                  <p role="alert" className="mt-1.5 text-[12px] text-[var(--status-danger)]">
                    {errors.password}
                  </p>
                ) : null}
              </div>
            ) : null}

            {screen === 'sign-up' ? (
              <TextField
                label="Confirm password"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }
                }}
                error={errors.confirmPassword || null}
                placeholder="Re-enter your password"
              />
            ) : null}

            {errors.form ? <p role="alert" className="text-[13px] text-[var(--status-danger)]">{errors.form}</p> : null}
            {statusMessage ? (
              <div
                role="status"
                className="rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] leading-5 text-[var(--text-primary)]"
              >
                {statusMessage}
              </div>
            ) : null}

            <button type="submit" disabled={busy} className="qf-btn qf-btn-primary !h-11 w-full">
              {busy ? 'Please wait…' : screen === 'sign-in'
                ? 'Sign in'
                : screen === 'sign-up'
                ? 'Create account'
                : screen === 'forgot-password' ? 'Send reset link' : 'Update password'}
            </button>
          </form>

          {screen !== 'forgot-password' && screen !== 'update-password' ? (
            <button
              type="button"
              onClick={() => void handleGooglePreview()}
              disabled={busy}
              className="qf-btn mt-3 !h-11 w-full"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          ) : null}

          {screen !== 'update-password' ? <p className="mt-5 text-center text-[13px] font-normal text-[var(--text-sage)]">
            {screen === 'sign-in' ? (
              <>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => switchScreen('sign-up')}
                  className="text-[var(--accent-mint)] transition-colors duration-150 hover:text-[var(--accent-mint-hover)]"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchScreen('sign-in')}
                  className="text-[var(--accent-mint)] transition-colors duration-150 hover:text-[var(--accent-mint-hover)]"
                >
                  Sign in
                </button>
              </>
            )}
          </p> : null}
        </div>
      </main>
    </div>
  );
}
