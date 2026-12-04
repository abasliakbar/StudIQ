import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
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
import { TaskRow } from '../tasks/TaskRow.tsx';

interface CalendarViewProps {
  onNewTask: (defaultDueDate: string) => void;
  onEditTask: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function CalendarView({ onNewTask, onEditTask }: CalendarViewProps) {
  const { tasks, subjectMap, todayKey, toggleTask, deleteTask } = useStudyStore();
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Month Grid */}
      <section
        aria-label="Monthly calendar"
        className="rounded-xl border border-[#262a33] bg-[#121418] p-4 sm:p-5 lg:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold tracking-tight text-[#f3f4f6]">
            {monthHeading}
          </h2>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setViewMonth((prev) => shiftYearMonth(prev.year, prev.month, -1))
              }
              aria-label="Previous month"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262a33] bg-[#181b21] text-[#d1d5db] transition-colors hover:border-[#363c48] hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={jumpToToday}
              className="min-h-9 rounded-lg border border-[#262a33] bg-[#181b21] px-3 py-1.5 text-xs font-medium text-[#e5e7eb] transition-colors hover:border-[#363c48]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() =>
                setViewMonth((prev) => shiftYearMonth(prev.year, prev.month, 1))
              }
              aria-label="Next month"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#262a33] bg-[#181b21] text-[#d1d5db] transition-colors hover:border-[#363c48] hover:text-white"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#9ca3af]">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1.5">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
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
                className={`flex min-h-14 flex-col items-stretch justify-between rounded-lg border p-1.5 text-left transition-colors sm:min-h-20 sm:p-2 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/10'
                    : cell.inCurrentMonth
                      ? 'border-[#222630] bg-[#0e1014] hover:border-[#363c48]'
                      : 'border-[#1a1d24] bg-[#0b0c0e]/70 text-[#6b7280] hover:border-[#262a33]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-medium tabular-nums ${
                      isToday
                        ? 'bg-indigo-600 text-white'
                        : cell.inCurrentMonth
                          ? 'text-[#e5e7eb]'
                          : 'text-[#6b7280]'
                    }`}
                  >
                    {cell.day}
                  </span>

                  {dayTasks.length > 0 ? (
                    <span className="text-[10px] font-medium tabular-nums text-[#9ca3af] sm:hidden">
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
                          className={`flex items-center gap-1 rounded px-1 py-0.5 text-[10px] leading-tight ${
                            task.completed
                              ? 'bg-[#181b21] text-[#6b7280] line-through'
                              : 'bg-[#181b21] text-[#e5e7eb]'
                          }`}
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subjColor ?? '#6b7280' }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{task.title}</span>
                        </div>
                      );
                    })}
                    {dayTasks.length > 2 ? (
                      <div className="px-1 text-[10px] text-[#9ca3af]">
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
                          style={{ backgroundColor: subjColor ?? '#9ca3af' }}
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
      <aside
        aria-labelledby="selected-day-heading"
        className="space-y-3 lg:col-span-4"
      >
        <div className="rounded-xl border border-[#262a33] bg-[#121418] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="selected-day-heading" className="text-sm font-semibold text-[#f3f4f6]">
                {selectedDayLabel}
              </h2>
              <p className="mt-0.5 text-xs text-[#9ca3af]">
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
              className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>

          <div className="mt-4">
            {selectedDayTasks.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Free day"
                description="Nothing is due on this date yet."
                actionLabel="Schedule a task"
                onAction={() => onNewTask(selectedDateKey)}
              />
            ) : (
              <ul className="space-y-2">
                {selectedDayTasks.map((task) => (
                  <li key={task.id}>
                    <TaskRow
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
        </div>
      </aside>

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
