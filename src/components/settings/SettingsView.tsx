import { useEffect, useState, type FormEvent } from 'react';
import { Check, LogOut, Trash2 } from 'lucide-react';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { DashboardCard } from '../ui/DashboardCard.tsx';
import { TextField } from '../ui/FormField.tsx';

interface SettingsViewProps {
  onSignOut: () => void;
}

export function SettingsView({ onSignOut }: SettingsViewProps) {
  const { profile, subjects, tasks, updateProfile, clearWorkspace, isLoading, isSaving, syncError } = useStudyStore();

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [email, setEmail] = useState(profile.email);
  const [academicFocus, setAcademicFocus] = useState(profile.academicFocus);
  const [weeklyGoal, setWeeklyGoal] = useState(String(profile.weeklyGoal));
  const [savedNotice, setSavedNotice] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setEmail(profile.email);
    setAcademicFocus(profile.academicFocus);
    setWeeklyGoal(String(profile.weeklyGoal));
  }, [profile]);

  const handleSaveProfile = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = displayName.trim();
    const parsedGoal = Number(weeklyGoal);

    let hasError = false;
    if (!trimmedName) {
      setNameError('Display name is required.');
      hasError = true;
    } else {
      setNameError(null);
    }

    if (!Number.isFinite(parsedGoal) || parsedGoal < 1 || parsedGoal > 100) {
      setGoalError('Weekly goal must be between 1 and 100 tasks.');
      hasError = true;
    } else {
      setGoalError(null);
    }

    if (hasError) return;

    setSavedNotice(false);
    void updateProfile({
      displayName: trimmedName,
      email: email.trim(),
      academicFocus: academicFocus.trim() || 'General Studies',
      weeklyGoal: Math.round(parsedGoal),
    }).then(() => {
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    }).catch(() => setSavedNotice(false));
  };

  return (
    <div>
      <header className="pb-8 pt-2">
        <div className="qf-caption">Preferences</div>
        <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="mt-1.5 text-[var(--text-sage)]">
          Profile details and weekly target for your account.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile & Study Preferences */}
        <div className="lg:col-span-7">
          <DashboardCard
            title="Profile & study goals"
            subtitle="Profile settings saved to your account"
          >
            <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  label="Display name"
                  name="displayName"
                  required
                  maxLength={48}
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  error={nameError}
                  placeholder="Your name"
                />

                <TextField
                  label="Academic focus"
                  name="academicFocus"
                  maxLength={60}
                  value={academicFocus}
                  onChange={(e) => setAcademicFocus(e.target.value)}
                  placeholder="e.g., Computer Science"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  label="Contact email"
                  name="email"
                  type="email"
                  optional
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                />

                <TextField
                  label="Weekly task goal"
                  name="weeklyGoal"
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={weeklyGoal}
                  onChange={(e) => {
                    setWeeklyGoal(e.target.value);
                    if (goalError) setGoalError(null);
                  }}
                  error={goalError}
                  hint="Target tasks per 7 days"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-4">
                {savedNotice && !syncError ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent-mint)]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Preferences saved
                  </span>
                ) : (
                  <span className="text-[12px] text-[var(--text-sage)]">
                    {isSaving ? 'Saving preferences…' : syncError ? 'Preferences not saved' : 'Changes save to your account'}
                  </span>
                )}

                <button type="submit" disabled={isSaving} className="qf-btn qf-btn-primary disabled:opacity-60">
                  Save preferences
                </button>
              </div>
            </form>
          </DashboardCard>
        </div>

        {/* Account & Cloud Data */}
        <div className="space-y-6 lg:col-span-5">
          <DashboardCard
            title="Account & sync"
            subtitle="Authentication active"
          >
            <div className="space-y-4">
              <p className="text-[13px] leading-5 text-[var(--text-sage)]">
                {isLoading ? 'Loading your account study data…' : syncError ? `Sync issue: ${syncError}` : 'Your study data is connected to your StudIQ account.'}
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={onSignOut} className="qf-btn flex-1">
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          </DashboardCard>

          <DashboardCard
            title="Account study data"
            subtitle="Current account workspace"
          >
            <div className="space-y-4">
              <dl className="grid grid-cols-2 gap-4 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <dt className="qf-caption">Subjects</dt>
                  <dd className="mt-1 text-[20px] font-medium text-[var(--text-primary)]">
                    {subjects.length}
                  </dd>
                </div>
                <div>
                  <dt className="qf-caption">Tasks</dt>
                  <dd className="mt-1 text-[20px] font-medium text-[var(--text-primary)]">
                    {tasks.length}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-[var(--status-danger-border)] bg-[var(--status-danger-subtle)] px-4 text-[13px] font-medium text-[var(--status-danger)] transition-colors duration-150 hover:bg-[var(--status-danger)] hover:text-[#171C1B]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset cloud workspace</span>
              </button>
            </div>
          </DashboardCard>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={clearWorkspace}
        title="Reset Workspace"
        confirmLabel="Reset Everything"
        message="This will permanently clear all subjects, tasks, habits, and habit completions in your account. This action cannot be undone."
      />
    </div>
  );
}
