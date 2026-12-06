import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  LogOut,
  Menu,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import type { NavView, Task } from '../../types/study.ts';
import { formatRelativeDue } from '../../utils/date.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { StudIQLogo } from '../ui/StudIQLogo.tsx';

interface AppHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onOpenMobileMenu: () => void;
  onNewTask: () => void;
  onNavigate: (view: NavView) => void;
  onSelectTask?: (task: Task) => void;
  onSignOut: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppHeader({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  onNewTask,
  onNavigate,
  onSelectTask,
  onSignOut,
}: AppHeaderProps) {
  const { overdueTasks, todayTasks, todayKey, profile, isOnline, isSaving, syncError, retrySync } = useStudyStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const searchInputId = useId();
  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const reminderItems = [...overdueTasks, ...todayTasks].slice(0, 6);
  const reminderCount = overdueTasks.length + todayTasks.length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="w-full max-w-[1208px] px-4 pt-5 sm:px-8 min-[900px]:px-14 min-[900px]:pt-7">
      <div className="flex items-center justify-between gap-3">
        {/* Mobile left: Drawer trigger + Logo */}
        <div className="flex items-center gap-3 min-[900px]:hidden">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center"
          >
            <StudIQLogo size={20} />
          </button>
        </div>

        {/* Right: Search + Reminders + Account (mobile) + Primary New task CTA */}
        <div className="ml-auto flex items-center gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            role="search"
            className="relative hidden sm:block sm:w-[220px] md:w-[260px]"
          >
            <label htmlFor={searchInputId} className="visually-hidden">
              Search tasks
            </label>
            <input
              id={searchInputId}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search tasks"
              className="qf-inp !h-10 pr-8"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-sage)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </form>

          {/* Reminders Popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setAccountOpen(false);
              }}
              aria-expanded={notifOpen}
              aria-label={
                reminderCount > 0
                  ? `Reminders (${reminderCount} due or overdue tasks)`
                  : 'Reminders (none pending)'
              }
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
            >
              <Bell className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
              {reminderCount > 0 ? (
                <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
              ) : null}
            </button>

            {notifOpen ? (
              <div
                role="region"
                aria-label="Study reminders"
                className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-4 shadow-[var(--shadow-popover)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">Reminders</p>
                    <p className="text-[12px] text-[var(--text-sage)]">
                      {reminderCount === 0
                        ? 'Nothing overdue or due today'
                        : `${reminderCount} ${reminderCount === 1 ? 'task' : 'tasks'} for today`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onNavigate('tasks');
                    }}
                    className="text-[12px] font-medium text-[var(--accent-mint)] hover:text-[var(--accent-mint-hover)]"
                  >
                    View all
                  </button>
                </div>

                {reminderItems.length === 0 ? (
                  <div className="flex flex-col items-center py-6 text-center">
                    <CheckCircle2 className="h-5 w-5 text-[var(--accent-mint)]" aria-hidden="true" />
                    <p className="mt-2 text-[13px] font-medium text-[var(--text-primary)]">
                      All clear
                    </p>
                    <p className="mt-0.5 text-[12px] text-[var(--text-sage)]">
                      No overdue or due-today tasks.
                    </p>
                  </div>
                ) : (
                  <ul className="mt-2 divide-y divide-[var(--border-hairline)]">
                    {reminderItems.map((task) => {
                      const due = task.dueDate ? formatRelativeDue(task.dueDate, todayKey) : null;
                      const isOverdue = Boolean(due?.isOverdue);
                      return (
                        <li key={task.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onSelectTask?.(task);
                            }}
                            className="flex w-full items-start gap-2.5 rounded-[8px] px-2 py-2.5 text-left transition-colors duration-150 hover:bg-[var(--bg-surface)]"
                          >
                            {isOverdue ? (
                              <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]"
                                aria-hidden="true"
                              />
                            ) : (
                              <CalendarClock
                                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-mint)]"
                                aria-hidden="true"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                                {task.title}
                              </p>
                              <p
                                className={`text-[12px] ${
                                  isOverdue
                                    ? 'text-[var(--accent-amber)]'
                                    : 'text-[var(--text-sage)]'
                                }`}
                              >
                                {due ? (isOverdue ? `Overdue · ${due.label}` : 'Due today') : 'Scheduled'}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          {/* Account Menu (shown on < 900px where sidebar is hidden) */}
          <div ref={accountRef} className="relative min-[900px]:hidden">
            <button
              type="button"
              onClick={() => {
                setAccountOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-expanded={accountOpen}
              aria-label="Account menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] text-[12px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
            >
              {getInitials(profile.displayName)}
            </button>

            {accountOpen ? (
              <div
                role="menu"
                aria-label="Account actions"
                className="absolute right-0 z-30 mt-2 w-56 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] p-2 shadow-[var(--shadow-popover)]"
              >
                <div className="border-b border-[var(--border-hairline)] px-2.5 py-2">
                  <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                    {profile.displayName}
                  </p>
                  <p className="truncate text-[12px] text-[var(--text-sage)]">
                    {profile.email || 'Your account'}
                  </p>
                </div>
                <div className="mt-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onNavigate('settings');
                    }}
                    className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  >
                    <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-[13px] text-[var(--accent-mint)] transition-colors duration-150 hover:bg-[var(--bg-surface)]"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onNewTask}
            className="qf-btn qf-btn-primary !px-3.5 sm:!px-[18px]"
          >
            <Plus className="h-4 w-4 sm:hidden" aria-hidden="true" />
            <span className="hidden sm:inline">New task</span>
            <span className="sr-only sm:hidden">New task</span>
          </button>
        </div>
      </div>
      {!isOnline ? <div role="status" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-subtle)] px-3 py-2 text-[12px] text-[var(--status-danger)]">Offline. Changes are not saved; pending changes are held only in this tab until reconnection.</div> : syncError ? <div role="alert" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-subtle)] px-3 py-2 text-[12px] text-[var(--status-danger)]"><span>Changes may not be saved yet. {syncError}</span><button type="button" onClick={() => void retrySync()} className="underline underline-offset-2">Retry sync</button></div> : isSaving ? <div role="status" className="mt-3 rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-[12px] text-[var(--text-sage)]">Saving changes to your account…</div> : null}
    </header>
  );
}
