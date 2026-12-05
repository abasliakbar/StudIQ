import { useState, type ReactNode } from 'react';
import type { AuthScreen, NavView, Task } from '../../types/study.ts';
import { AppHeader } from './AppHeader.tsx';
import { AppSidebar, SIDEBAR_NAV_ITEMS } from './AppSidebar.tsx';

interface AppShellProps {
  activeView: NavView;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onNavigate: (view: NavView) => void;
  onNewTask: () => void;
  onOpenAuth: (screen: AuthScreen) => void;
  onSelectTask?: (task: Task) => void;
  children: ReactNode;
}

const MOBILE_BAR_VIEWS: readonly NavView[] = ['dashboard', 'subjects', 'tasks', 'calendar', 'activity'];

export function AppShell({
  activeView,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onNewTask,
  onOpenAuth,
  onSelectTask,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavItems = SIDEBAR_NAV_ITEMS.filter((item) => MOBILE_BAR_VIEWS.includes(item.id));

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg-ground)] text-[var(--text-primary)] min-[900px]:flex-row">
      <a
        href="#main-content"
        className="visually-hidden fixed left-3 top-3 z-50 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-raised)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] shadow-[var(--shadow-popover)]"
      >
        Skip to main content
      </a>

      <AppSidebar
        activeView={activeView}
        onNavigate={onNavigate}
        onOpenAuth={onOpenAuth}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-20 min-[900px]:pb-0">
        <AppHeader
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          onSearchSubmit={onSearchSubmit}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNewTask={onNewTask}
          onNavigate={onNavigate}
          onOpenAuth={onOpenAuth}
          onSelectTask={onSelectTask}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="w-full max-w-[1208px] flex-1 px-4 pb-12 pt-6 outline-none sm:px-8 min-[900px]:px-14 min-[900px]:pb-16 min-[900px]:pt-8"
        >
          <div key={activeView} className="sf-view-enter">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (< 900px) */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] bg-[var(--bg-ground)] px-2 pb-[env(safe-area-inset-bottom)] min-[900px]:hidden"
      >
        <div className="grid grid-cols-5 gap-1 py-1.5">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-[8px] px-1 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-sage)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? 'text-[var(--accent-mint)]' : ''}`}
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
