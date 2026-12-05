import { Pencil, Trash2 } from 'lucide-react';
import type { Subject } from '../../types/study.ts';

interface SubjectCardProps {
  subject: Subject;
  activeCount: number;
  completedCount: number;
  onEdit?: (subject: Subject) => void;
  onDelete?: (subject: Subject) => void;
  onSelect?: (subject: Subject) => void;
}

export function SubjectCard({
  subject,
  activeCount,
  completedCount,
  onEdit,
  onDelete,
  onSelect,
}: SubjectCardProps) {
  const totalCount = activeCount + completedCount;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <article className="group flex flex-col justify-between rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 transition-colors duration-150 hover:bg-[var(--bg-raised)]/60">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect?.(subject)}
          disabled={!onSelect}
          className={`flex min-w-0 items-center gap-2.5 text-left ${
            onSelect ? 'cursor-pointer hover:opacity-90' : 'cursor-default'
          }`}
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: subject.color }}
            aria-hidden="true"
          />
          <h2 className="truncate text-[16px] font-medium leading-6 text-[var(--text-primary)]">
            {subject.name}
          </h2>
        </button>

        {onEdit || onDelete ? (
          <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity duration-150 sm:opacity-70 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            {onEdit ? (
              <button
                type="button"
                onClick={() => onEdit(subject)}
                aria-label={`Edit ${subject.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(subject)}
                aria-label={`Delete ${subject.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--status-danger-subtle)] hover:text-[var(--status-danger)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-5 space-y-2.5">
        <div className="h-1 w-full overflow-hidden rounded-[2px] bg-[var(--border-hairline)]">
          <div
            className="h-1 rounded-[2px] bg-[var(--accent-mint)] transition-[width] duration-150 ease-out"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[13px] text-[var(--text-sage)]">
          <span>
            {activeCount} active · {completedCount} done
          </span>
          <span>{totalCount > 0 ? `${completionPct}%` : 'No tasks'}</span>
        </div>
      </div>
    </article>
  );
}
