import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { Task } from '../../types/study.ts';
import {
  formatDisplayDate,
  getCalendarGrid,
  parseDateKey,
  shiftYearMonth,
  toDateKey,
} from '../../utils/date.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { LoadingState } from '../ui/LoadingState.tsx';
import { TaskItem } from '../tasks/TaskItem.tsx';

interface CalendarViewProps {
  onNewTask: (defaultDueDate: string) => void;
  onEditTask: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function CalendarView({ onNewTask, onEditTask }: CalendarViewProps) {
  const { tasks, subjectMap, isLoading, todayKey, toggleTask, deleteTask } = useStudyStore();
  const initialParsed = parseDateKey(todayKey) ?? { year: 2026, month: 12, day: 5 };

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>({
    year: initialParsed.year,
    month: initialParsed.month,
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const cells = useMemo(
    () => getCalendarGrid(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month],
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const list = map.get(task.dueDate);
      if (list) list.push(task);
      else map.set(task.dueDate, [task]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => Number(a.completed) - Number(b.completed));
    }
    return map;
  }, [tasks]);

  if (isLoading) {
    return <LoadingState variant="cards" rows={3} label="Loading calendar..." />;
  }

  const monthHeading = formatDisplayDate(toDateKey(viewMonth.year, viewMonth.month, 1), {
    month: 'long',
    year: 'numeric',
  });

  const selectedDayTasks = tasksByDate.get(selectedDateKey) ?? [];
  const selectedDayLabel = formatDisplayDate(selectedDateKey, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const jumpToToday = () => {
    const parsed = parseDateKey(todayKey);
    if (parsed) {
      setViewMonth({ year: parsed.year, month: parsed.month });
    }
    setSelectedDateKey(todayKey);
  };

  return (
    <div>
      <header className="pb-8 pt-2">
        <div className="qf-caption">Schedule</div>
        <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
          Calendar
        </h1>
        <p className="mt-1.5 text-[var(--text-sage)]">
          Inspect upcoming deadlines and plan each study day.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Month Grid */}
        <section aria-label="Monthly calendar" className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <h2 className="text-[16px] font-medium text-[var(--text-primary)]">{monthHeading}</h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setViewMonth((prev) => shiftYearMonth(prev.year, prev.month, -1))
                }
                aria-label="Previous month"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={jumpToToday}
                className="h-8 rounded-[8px] border border-[var(--border-hairline)] px-3 text-[13px] font-medium text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() =>
                  setViewMonth((prev) => shiftYearMonth(prev.year, prev.month, 1))
                }
                aria-label="Next month"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-hairline)] text-[var(--text-sage)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 border-t border-[var(--border-hairline)] py-2 text-center text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-sage)]">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((cell) => {
              const dayTasks = tasksByDate.get(cell.dateKey) ?? [];
              const isToday = cell.dateKey === todayKey;
              const isSelected = cell.dateKey === selectedDateKey;
              const labelDate = formatDisplayDate(cell.dateKey);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  aria-label={`${labelDate}, ${dayTasks.length} ${
                    dayTasks.length === 1 ? 'task' : 'tasks'
                  }`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedDateKey(cell.dateKey);
                    if (!cell.inCurrentMonth) {
                      const parsed = parseDateKey(cell.dateKey);
                      if (parsed) setViewMonth({ year: parsed.year, month: parsed.month });
                    }
                  }}
                  className={`flex min-h-14 flex-col items-stretch justify-between rounded-[8px] border p-1.5 text-left transition-colors duration-150 sm:min-h-20 sm:p-2 ${
                    isSelected
                      ? 'border-[var(--accent-mint)] bg-[var(--bg-raised)]'
                      : cell.inCurrentMonth
                      ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-raised)]/60'
                      : 'border-[var(--border-hairline)]/60 bg-transparent text-[var(--text-sage)] hover:bg-[var(--bg-surface)]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium ${
                        isToday
                          ? 'bg-[var(--accent-mint)] text-[#171C1B]'
                          : cell.inCurrentMonth
                          ? 'text-[var(--text-primary)]'
                          : 'text-[var(--text-sage)]/60'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {dayTasks.length > 0 ? (
                      <span className="text-[10px] text-[var(--text-sage)] sm:hidden">
                        {dayTasks.length}
                      </span>
                    ) : null}
                  </div>

                  {/* Desktop task previews */}
                  {dayTasks.length > 0 ? (
                    <div className="mt-1 hidden space-y-0.5 sm:block">
                      {dayTasks.slice(0, 2).map((task) => {
                        const subjColor = task.subjectId
                          ? subjectMap[task.subjectId]?.color
                          : undefined;
                        return (
                          <div
                            key={task.id}
                            className={`flex items-center gap-1 rounded px-1 py-0.5 text-[11px] leading-tight ${
                              task.completed
                                ? 'text-[var(--text-sage)] line-through opacity-60'
                                : 'bg-[var(--bg-ground)]/60 text-[var(--text-primary)]'
                            }`}
                          >
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: subjColor ?? '#98A49D' }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{task.title}</span>
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 ? (
                        <div className="px-1 text-[10px] text-[var(--text-sage)]">
                          +{dayTasks.length - 2} more
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {/* Mobile color dots */}
                  {dayTasks.length > 0 ? (
                    <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden" aria-hidden="true">
                      {dayTasks.slice(0, 4).map((task) => {
                        const subjColor = task.subjectId
                          ? subjectMap[task.subjectId]?.color
                          : undefined;
                        return (
                          <span
                            key={task.id}
                            className={`h-1.5 w-1.5 rounded-full ${
                              task.completed ? 'opacity-40' : ''
                            }`}
                            style={{ backgroundColor: subjColor ?? '#98A49D' }}
                          />
                        );
                      })}
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Agenda */}
        <aside aria-labelledby="selected-day-heading" className="lg:col-span-4">
          <div className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex items-start justify-between gap-2 pb-4">
              <div>
                <h2
                  id="selected-day-heading"
                  className="text-[16px] font-medium text-[var(--text-primary)]"
                >
                  {selectedDayLabel}
                </h2>
                <p className="mt-0.5 text-[13px] text-[var(--text-sage)]">
                  {selectedDayTasks.length === 0
                    ? 'No tasks due on this date'
                    : `${selectedDayTasks.length} ${
                        selectedDayTasks.length === 1 ? 'task' : 'tasks'
                      } scheduled`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNewTask(selectedDateKey)}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-[8px] border border-[var(--border-hairline)] px-2.5 text-[13px] font-medium text-[var(--accent-mint)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>

            {selectedDayTasks.length === 0 ? (
              <EmptyState
                compact
                title="Free day"
                description="Nothing due on this date."
                actionLabel="Schedule task"
                onAction={() => onNewTask(selectedDateKey)}
              />
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {selectedDayTasks.map((task) => (
                  <li key={task.id}>
                    <TaskItem
                      task={task}
                      subject={task.subjectId ? subjectMap[task.subjectId] : undefined}
                      todayKey={todayKey}
                      onToggle={toggleTask}
                      onEdit={onEditTask}
                      onDelete={setDeletingTask}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) deleteTask(deletingTask.id);
        }}
        title="Delete Task"
        message={
          deletingTask
            ? `Delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
