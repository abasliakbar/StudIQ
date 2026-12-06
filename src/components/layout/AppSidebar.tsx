import {
  Activity,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  LayoutGrid,
  Repeat,
  LogIn,
  Settings,
  X,
} from 'lucide-react';
import type { AuthScreen, NavView } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { StudIQLogo } from '../ui/StudIQLogo.tsx';

export interface SidebarNavItem {
  id: NavView;
  label: string;
  shortLabel: string;
  icon: typeof LayoutGrid;
}

export const SIDEBAR_NAV_ITEMS: readonly SidebarNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutGrid },
  { id: 'subjects', label: 'My Subjects', shortLabel: 'Subjects', icon: BookOpen },
  { id: 'tasks', label: 'Tasks', shortLabel: 'Tasks', icon: CheckCircle2 },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays },
  { id: 'habits', label: 'Habits', shortLabel: 'Habits', icon: Repeat },
  { id: 'activity', label: 'Activity', shortLabel: 'Activity', icon: Activity },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

interface AppSidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  onOpenAuth: (screen: AuthScreen) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppSidebar({
  activeView,
  onNavigate,
  onOpenAuth,
  mobileOpen = false,
  onCloseMobile,
}: AppSidebarProps) {
  const { profile } = useStudyStore();

  const handleNavClick = (view: NavView) => {
    onNavigate(view);
    onCloseMobile?.();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col gap-8 bg-[var(--bg-ground)] px-4 py-7 text-[var(--text-primary)]">
      {/* Brand */}
      <div className="flex items-center justify-between px-3">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center text-left transition-opacity duration-150 hover:opacity-90"
        >
          <StudIQLogo size={22} />
        </button>

        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] min-[900px]:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Navigation */}
      <nav aria-label="Primary" className="flex flex-1 flex-col gap-[2px] overflow-y-auto">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center gap-3 rounded-[8px] px-3 text-[14px] font-normal transition-colors duration-150 ${
                isActive
                  ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                  : 'text-[var(--text-sage)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[var(--accent-mint)]' : 'text-[var(--text-sage)]'
                }`}
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom User Row */}
      <div className="mt-auto flex items-center justify-between gap-2 px-3">
        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left transition-colors duration-150 hover:text-[var(--text-primary)]"
          title="Workspace settings"
        >
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-raised)] text-[12px] font-medium text-[var(--text-primary)]">
            {getInitials(profile.displayName)}
          </span>
          <span className="truncate text-[14px] text-[var(--text-sage)]">
            {profile.displayName}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenAuth('sign-in');
            onCloseMobile?.();
          }}
          aria-label="Sign in"
          title="Sign in"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
        >
          <LogIn className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (>= 900px) */}
      <aside className="hidden min-[900px]:flex min-[900px]:w-[232px] min-[900px]:shrink-0 min-[900px]:flex-col min-[900px]:border-r min-[900px]:border-[var(--border-hairline)]">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Drawer (< 900px) */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex min-[900px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/65"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] border-r border-[var(--border-hairline)] bg-[var(--bg-ground)] shadow-[var(--shadow-popover)]">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
