import type { ReactNode } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Flame,
  LayoutDashboard,
  Plus,
  Sparkles,
} from 'lucide-react';
import type { NavView } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';

interface AppShellProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  onNewTask: () => void;
  children: ReactNode;
}

interface NavItem {
  id: NavView;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'subjects', label: 'Subjects', icon: BookOpen },
];

const VIEW_META: Record<NavView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Daily focus, study momentum, and 12-month activity',
  },
  tasks: {
    title: 'Tasks',
    subtitle: 'Organize assignments, readings, and study milestones',
  },
  calendar: {
    title: 'Calendar',
    subtitle: 'Schedule deadlines and review upcoming study days',
  },
  subjects: {
    title: 'Subjects',
    subtitle: 'Manage your courses and color-coded topics',
  },
};

export function AppShell({ activeView, onNavigate, onNewTask, children }: AppShellProps) {
  const { tasks, subjects, currentStreak } = useStudyStore();
  const activeTaskCount = tasks.filter((t) => !t.completed).length;
  const meta = VIEW_META[activeView];

  const badgeFor = (id: NavView): number | null => {
    if (id === 'tasks' && activeTaskCount > 0) return activeTaskCount;
    if (id === 'subjects' && subjects.length > 0) return subjects.length;
    return null;
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#0b0c0e] text-[#f3f4f6] md:flex-row">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-lg border border-indigo-400 bg-[#121418] px-3 py-2 text-xs font-medium text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-[#262a33] md:bg-[#0e1014]">
        <div className="flex h-14 items-center gap-2.5 border-b border-[#262a33] px-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-semibold tracking-tight text-[#f3f4f6]">
              StudyFlow
            </span>
            <span className="block text-[11px] text-[#9ca3af]">Student Workspace</span>
          </div>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={onNewTask}
            className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Task</span>
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 space-y-1 px-3 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const count = badgeFor(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#181b21] text-[#f3f4f6] shadow-[inset_0_0_0_1px_#2d323e]'
                    : 'text-[#9ca3af] hover:bg-[#14171d] hover:text-[#e5e7eb]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-indigo-400' : 'text-[#9ca3af]'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {count !== null ? (
                  <span className="rounded-md bg-[#1e222a] px-1.5 py-0.5 text-[11px] tabular-nums text-[#d1d5db]">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#262a33] p-3">
          <div className="flex items-center justify-between rounded-lg border border-[#262a33] bg-[#121418] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Flame
                className={`h-4 w-4 ${
                  currentStreak > 0 ? 'text-amber-400' : 'text-[#6b7280]'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs text-[#9ca3af]">Study streak</span>
            </div>
            <span className="text-xs font-semibold tabular-nums text-[#f3f4f6]">
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b border-[#262a33] bg-[#0b0c0e]/90 px-4 py-2.5 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-indigo-500/30 bg-indigo-500/15 text-indigo-400 md:hidden">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-[#f3f4f6] md:text-lg">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-[#9ca3af] sm:block">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onNewTask}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 md:hidden"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 outline-none md:px-6 md:py-6"
        >
          <div key={activeView} className="sf-view-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#262a33] bg-[#0e1014]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-4 gap-1 py-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-indigo-400' : 'text-[#9ca3af] hover:text-[#e5e7eb]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
