import type { Subject } from '../../types/study.ts';

interface SubjectBadgeProps {
  subject: Subject | null | undefined;
  compact?: boolean;
}

export function SubjectBadge({ subject, compact = false }: SubjectBadgeProps) {
  if (!subject) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#262a33] bg-[#181b21] px-2 py-0.5 text-xs text-[#9ca3af]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#6b7280]" aria-hidden="true" />
        <span>General</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#262a33] bg-[#181b21] ${
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-xs'
      } font-medium text-[#e5e7eb]`}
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
