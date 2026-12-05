import type { ReactNode } from 'react';

interface DashboardCardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  headerIcon?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  noPadding?: boolean;
}

export function DashboardCard({
  title,
  subtitle,
  action,
  headerIcon,
  children,
  className = '',
  contentClassName = '',
  noPadding = false,
}: DashboardCardProps) {
  const hasHeader = Boolean(title || subtitle || action || headerIcon);

  return (
    <section
      className={`rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] ${className}`}
    >
      {hasHeader ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {headerIcon ? (
              <span className="shrink-0 text-[var(--text-sage)]">{headerIcon}</span>
            ) : null}
            <div className="min-w-0">
              {title ? (
                <h2 className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                  {title}
                </h2>
              ) : null}
              {subtitle ? (
                <p className="mt-0.5 truncate text-[13px] text-[var(--text-sage)]">{subtitle}</p>
              ) : null}
            </div>
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={`${noPadding ? '' : 'p-5'} ${contentClassName}`}>{children}</div>
    </section>
  );
}
