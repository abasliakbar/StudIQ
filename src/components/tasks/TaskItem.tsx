import { Check, Pencil, Trash2 } from 'lucide-react';
import type { Subject, Task } from '../../types/study.ts';
import { formatRelativeDue } from '../../utils/date.ts';
import { SubjectBadge } from '../ui/SubjectBadge.tsx';

interface TaskItemProps {
  task: Task;
  subject: Subject | undefined;
  todayKey: string;
  onToggle: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function TaskItem({
  task,
  subject,
  todayKey,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const dueInfo = task.dueDate ? formatRelativeDue(task.dueDate, todayKey) : null;
  const showOverdue = Boolean(!task.completed && dueInfo?.isOverdue);

  return (
    <div className="group flex items-start gap-3.5 py-4 transition-colors duration-150">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        onClick={() => onToggle(task.id)}
        className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-150 ${
          task.completed
            ? 'border-[var(--accent-mint)] bg-[var(--accent-mint)] text-[#171C1B]'
            : 'border-[var(--border-strong)] bg-transparent text-transparent hover:border-[var(--accent-mint)]'
        }`}
      >
        {task.completed ? <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" /> : null}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={() => onEdit?.(task)}
            disabled={!onEdit}
            className={`text-left text-[14px] leading-[22px] transition-colors duration-150 ${
              onEdit ? 'hover:text-[var(--accent-mint)]' : 'cursor-default'
            } ${
              task.completed
                ? 'text-[var(--text-sage)] line-through'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {task.title}
          </button>

          <div className="flex shrink-0 items-center gap-4 text-[13px]">
            <SubjectBadge subject={subject} compact />

            {dueInfo ? (
              <span
                className={
                  showOverdue
                    ? 'text-[var(--accent-amber)]'
                    : dueInfo.isToday && !task.completed
                    ? 'text-[var(--accent-mint)]'
                    : 'text-[var(--text-sage)]'
                }
              >
                {showOverdue ? `Overdue · ${dueInfo.label}` : dueInfo.label}
              </span>
            ) : null}
          </div>
        </div>

        {task.notes ? (
          <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-[var(--text-sage)]">
            {task.notes}
          </p>
        ) : null}
      </div>

      {onEdit || onDelete ? (
        <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete "${task.title}"`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--status-danger-subtle)] hover:text-[var(--status-danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
