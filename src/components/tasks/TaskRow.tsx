import { AlertCircle, Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import type { Subject, Task } from '../../types/study.ts';
import { formatRelativeDue } from '../../utils/date.ts';
import { SubjectBadge } from '../ui/SubjectBadge.tsx';

interface TaskRowProps {
  task: Task;
  subject: Subject | undefined;
  todayKey: string;
  onToggle: (id: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function TaskRow({
  task,
  subject,
  todayKey,
  onToggle,
  onEdit,
  onDelete,
}: TaskRowProps) {
  const dueInfo = task.dueDate ? formatRelativeDue(task.dueDate, todayKey) : null;
  const showOverdue = Boolean(!task.completed && dueInfo?.isOverdue);

  return (
    <div
      className={`group flex items-start gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
        task.completed
          ? 'border-[#1f232b] bg-[#101216]'
          : 'border-[#262a33] bg-[#121418] hover:border-[#363c48]'
      }`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        onClick={() => onToggle(task.id)}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
          task.completed
            ? 'border-emerald-500 bg-emerald-500 text-slate-950'
            : 'border-[#4b5563] bg-[#0e1014] text-transparent hover:border-indigo-400'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span
            className={`text-sm font-medium leading-snug ${
              task.completed ? 'text-[#6b7280] line-through' : 'text-[#f3f4f6]'
            }`}
          >
            {task.title}
          </span>
        </div>

        {task.notes ? (
          <p
            className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
              task.completed ? 'text-[#6b7280]' : 'text-[#9ca3af]'
            }`}
          >
            {task.notes}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <SubjectBadge subject={subject} compact />

          {dueInfo ? (
            <span
              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                showOverdue
                  ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
                  : dueInfo.isToday && !task.completed
                    ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300'
                    : 'border border-[#262a33] bg-[#181b21] text-[#9ca3af]'
              }`}
            >
              {showOverdue ? (
                <AlertCircle className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Calendar className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{showOverdue ? `Overdue · ${dueInfo.label}` : dueInfo.label}</span>
            </span>
          ) : null}
        </div>
      </div>

      {onEdit || onDelete ? (
        <div className="flex shrink-0 items-center gap-1 opacity-100 transition-opacity sm:opacity-75 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit "${task.title}"`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9ca3af] transition-colors hover:bg-[#1e222a] hover:text-[#f3f4f6]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete "${task.title}"`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9ca3af] transition-colors hover:bg-rose-500/15 hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
