import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  accentClass?: string;
}

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  accentClass = 'text-[var(--accent-mint)] bg-[var(--accent-subtle)] border-[var(--accent-border)]',
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--border-default)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-muted)]">{label}</span>
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${accentClass}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
        {value}
      </div>
      <p className="mt-1 truncate text-[11px] text-[var(--text-muted)]">{helper}</p>
    </div>
  );
}
