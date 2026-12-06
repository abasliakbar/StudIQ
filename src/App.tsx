import { useEffect, useState, type ReactNode } from 'react';
import type { AuthScreen, NavView, Task } from './types/study.ts';
import { StudyProvider, useStudyStore } from './hooks/useStudyStore.tsx';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { isRecoveryRedirect, resolveAuthRoute } from './utils/authRouting.ts';
import { AppShell } from './components/layout/AppShell.tsx';
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { SubjectsView } from './components/subjects/SubjectsView.tsx';
import { TasksView } from './components/tasks/TasksView.tsx';
import { CalendarView } from './components/calendar/CalendarView.tsx';
import { ActivityView } from './components/activity/ActivityView.tsx';
import { SettingsView } from './components/settings/SettingsView.tsx';
import { HabitsView } from './components/habits/HabitsView.tsx';
import { AuthView } from './components/auth/AuthView.tsx';
import { TaskFormModal } from './components/tasks/TaskFormModal.tsx';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { loading, user } = useAuth();
  const decision = resolveAuthRoute(loading ? 'loading' : user ? 'authenticated' : 'unauthenticated', false);
  if (decision === 'loading') return <div className="grid min-h-dvh place-items-center"><div role="status" className="text-[var(--text-sage)]">Restoring your session…</div></div>;
  if (decision === 'redirect-login') return <AuthView screen="sign-in" onChangeScreen={() => {}} onBackToWorkspace={() => {}} />;
  return <>{children}</>;
}

function StudIQApp() {
  const { addTask, updateTask, dataReady, isLoading: studyLoading, syncError, isOnline, retrySync } = useStudyStore();
  const { user, loading, signOut } = useAuth();
  const recoveryFlow = isRecoveryRedirect(window.location.search, window.location.hash);
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [authScreen, setAuthScreen] = useState<AuthScreen | null>(recoveryFlow ? 'update-password' : null);
  const [searchQuery, setSearchQuery] = useState('');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultDueDate, setDefaultDueDate] = useState<string | null>(null);
  useEffect(() => { if (user && authScreen && authScreen !== 'update-password') setAuthScreen(null); }, [user, authScreen]);

  const openCreateTask = (dueDate?: string) => { setEditingTask(null); setDefaultDueDate(dueDate ?? null); setTaskModalOpen(true); };
  const openEditTask = (task: Task) => { setEditingTask(task); setDefaultDueDate(null); setTaskModalOpen(true); };
  const handleGlobalSearchChange = (value: string) => { setSearchQuery(value); if (value.trim() && activeView !== 'tasks') setActiveView('tasks'); };

  if (loading) return <div className="grid min-h-dvh place-items-center"><div role="status" className="text-[var(--text-sage)]">Restoring your session…</div></div>;
  if (authScreen === 'update-password' && user) return <AuthView screen="update-password" onChangeScreen={setAuthScreen} onBackToWorkspace={() => setAuthScreen(null)} />;
  const routeDecision = resolveAuthRoute(user ? 'authenticated' : 'unauthenticated', Boolean(authScreen && authScreen !== 'update-password'));
  if (routeDecision === 'show-auth') return <AuthView screen={authScreen ?? 'sign-in'} onChangeScreen={setAuthScreen} onBackToWorkspace={() => setAuthScreen(null)} />;
  if (routeDecision === 'redirect-app') return null;
  if (routeDecision === 'redirect-login') return <AuthView screen="sign-in" onChangeScreen={setAuthScreen} onBackToWorkspace={() => setAuthScreen(null)} />;
  if (user && !dataReady) return <div className="grid min-h-dvh place-items-center p-6 text-center"><div>{studyLoading ? <p role="status" className="text-[var(--text-sage)]">Loading your account data…</p> : <><p role="alert" className="text-[var(--text-primary)]">{isOnline ? syncError || 'Your account data could not be loaded.' : 'You are offline. Your account data is unavailable until you reconnect.'}</p><button type="button" disabled={!isOnline} onClick={() => void retrySync()} className="qf-btn qf-btn-primary mt-4 disabled:opacity-50">Retry connection</button></>}</div></div>;

  return (
    <ProtectedRoute>
      <AppShell activeView={activeView} searchQuery={searchQuery} onSearchChange={handleGlobalSearchChange} onSearchSubmit={() => setActiveView('tasks')} onNavigate={setActiveView} onNewTask={() => openCreateTask()} onSelectTask={openEditTask} onSignOut={() => void signOut()}>
        {activeView === 'dashboard' ? <DashboardView onNewTask={openCreateTask} onEditTask={openEditTask} onNavigate={setActiveView} /> : null}
        {activeView === 'subjects' ? <SubjectsView /> : null}
        {activeView === 'tasks' ? <TasksView searchQuery={searchQuery} onSearchChange={setSearchQuery} onNewTask={() => openCreateTask()} onEditTask={openEditTask} /> : null}
        {activeView === 'calendar' ? <CalendarView onNewTask={openCreateTask} onEditTask={openEditTask} /> : null}
        {activeView === 'habits' ? <HabitsView /> : null}
        {activeView === 'activity' ? <ActivityView onEditTask={openEditTask} /> : null}
        {activeView === 'settings' ? <SettingsView onSignOut={() => void signOut()} /> : null}
        <TaskFormModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} initialTask={editingTask} defaultDueDate={defaultDueDate} onSubmit={(input) => { if (editingTask) updateTask(editingTask.id, input); else addTask(input); }} />
      </AppShell>
    </ProtectedRoute>
  );
}

export function App() {
  return <AuthProvider><StudyProvider><StudIQApp /></StudyProvider></AuthProvider>;
}

export default App;
