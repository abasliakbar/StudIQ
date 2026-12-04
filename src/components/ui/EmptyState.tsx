import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2c313c] bg-[#121418]/60 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#262a33] bg-[#181b21] text-[#9ca3af]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3.5 text-sm font-medium text-[#f3f4f6]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#9ca3af]">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#363c48] bg-[#181b21] px-3.5 py-1.5 text-xs font-medium text-[#f3f4f6] transition-colors hover:border-indigo-500/50 hover:bg-[#1e222a]"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
