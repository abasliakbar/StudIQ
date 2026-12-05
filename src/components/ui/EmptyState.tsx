import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`border-t border-b border-[var(--border-hairline)] ${
        compact ? 'py-5' : 'py-8'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-[var(--text-primary)]">{title}</p>
          {description ? (
            <p className="mt-1 text-[13px] leading-5 text-[var(--text-sage)]">{description}</p>
          ) : null}
        </div>
        {actionLabel && onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="shrink-0 text-[13px] font-medium text-[var(--accent-mint)] transition-colors duration-150 hover:text-[var(--accent-mint-hover)]"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
