interface LoadingStateProps {
  label?: string;
  rows?: number;
  variant?: 'list' | 'cards';
}

export function LoadingState({
  label = 'Loading workspace...',
  rows = 3,
  variant = 'list',
}: LoadingStateProps) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className="space-y-3">
      <span className="visually-hidden">{label}</span>
      {variant === 'cards' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: rows }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
            >
              <div className="h-4 w-1/2 rounded bg-[var(--bg-raised)]" />
              <div className="mt-3 h-3 w-1/3 rounded bg-[var(--bg-raised)]" />
              <div className="mt-6 h-1.5 w-full rounded bg-[var(--bg-raised)]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="border-t border-[var(--border-hairline)]">
          {Array.from({ length: rows }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3.5 border-b border-[var(--border-hairline)] py-4 animate-pulse"
            >
              <div className="h-[18px] w-[18px] shrink-0 rounded-full bg-[var(--bg-raised)]" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-2/3 rounded bg-[var(--bg-raised)]" />
                <div className="h-2.5 w-1/3 rounded bg-[var(--bg-surface)]" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
