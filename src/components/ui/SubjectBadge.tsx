import type { Subject } from '../../types/study.ts';

interface SubjectBadgeProps {
  subject: Subject | null | undefined;
  compact?: boolean;
}

export function SubjectBadge({ subject, compact = false }: SubjectBadgeProps) {
  if (!subject) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-[var(--text-sage)] ${
          compact ? 'text-[12px]' : 'text-[13px]'
        }`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]" aria-hidden="true" />
        <span>General</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 text-[var(--text-sage)] ${
        compact ? 'text-[12px]' : 'text-[13px]'
      }`}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: subject.color }}
        aria-hidden="true"
      />
      <span className="truncate">{subject.name}</span>
    </span>
  );
}
