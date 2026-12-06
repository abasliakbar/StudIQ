import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { NavView, Task } from '../../types/study.ts';
import { formatDisplayDate, formatRelativeDue, parseDateKey } from '../../utils/date.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { LoadingState } from '../ui/LoadingState.tsx';
import { ProgressRing } from '../ui/ProgressRing.tsx';
import { ActivityHeatmap } from './ActivityHeatmap.tsx';
import { DashboardCard } from '../ui/DashboardCard.tsx';
import { isHabitScheduled } from '../../utils/habits.ts';

interface DashboardViewProps {
  onNewTask: (defaultDueDate?: string) => void;
  onEditTask: (task: Task) => void;
  onNavigate: (view: NavView) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardView({
  onEditTask,
  onNavigate,
}: DashboardViewProps) {
  const {
    subjects,
    tasks,
    profile,
    isLoading,
    todayKey,
    subjectMap,
    todayTasks,
    overdueTasks,
    upcomingTasks,
    completedTodayCount,
    currentStreak,
    activityByDate,
    weeklySummary,
    habits, completions,
    addTask,
    toggleTask,
  } = useStudyStore();

  const [quickOpen, setQuickOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubjectId, setQuickSubjectId] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  if (isLoading) {
    return <LoadingState variant="list" rows={4} label="Loading dashboard..." />;
  }

  // Tasks due today (pending + completed today) plus any overdue tasks
  const completedTodayTasks = tasks.filter(
    (t) => t.completed && t.completedDate === todayKey,
  );
  const todayListTasks: Task[] = [
    ...overdueTasks,
    ...todayTasks,
    ...completedTodayTasks.filter(
      (ct) => !overdueTasks.some((o) => o.id === ct.id) && !todayTasks.some((tt) => tt.id === ct.id),
    ),
  ];

  const todayTotal = todayListTasks.length;
  const todayDoneCount = todayListTasks.filter((t) => t.completed).length;
  const todayPct = todayTotal > 0 ? Math.round((todayDoneCount / todayTotal) * 100) : 0;

  const nextDeadlines = upcomingTasks.slice(0, 4);
  const todayHabits = habits.filter(h => !h.archived && isHabitScheduled(h, todayKey));
  const doneHabits = todayHabits.filter(h => completions.some(c => c.habitId === h.id && c.date === todayKey));
  const habitPercent = todayHabits.length ? Math.round(doneHabits.length / todayHabits.length * 100) : 0;

  const formattedToday = formatDisplayDate(todayKey, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // Calm summary sentence under greeting
  const activeTodayCount = overdueTasks.length + todayTasks.length;
  const firstDeadline = nextDeadlines[0];
  const firstDeadlineDay = firstDeadline?.dueDate
    ? formatDisplayDate(firstDeadline.dueDate, { weekday: 'long' })
    : null;

  const summaryParts: string[] = [];
  if (activeTodayCount === 0) {
    summaryParts.push(
      completedTodayCount > 0
        ? `${completedTodayCount} ${completedTodayCount === 1 ? 'task' : 'tasks'} finished today.`
        : 'No tasks due today.',
    );
  } else {
    summaryParts.push(
      `${activeTodayCount} ${activeTodayCount === 1 ? 'task' : 'tasks'} today${
        overdueTasks.length > 0 ? ` (${overdueTasks.length} overdue)` : ''
      }.`,
    );
  }
  if (firstDeadlineDay) {
    summaryParts.push(`Next deadline lands on ${firstDeadlineDay}.`);
  }
  if (currentStreak > 0) {
    summaryParts.push(`${currentStreak}-day streak.`);
  }

  const handleQuickCreate = (event: FormEvent) => {
    event.preventDefault();
    if (!quickTitle.trim()) {
      setQuickError('Enter a task title.');
      return;
    }
    addTask({
      title: quickTitle.trim(),
      subjectId: quickSubjectId || null,
      dueDate: todayKey,
    });
    setQuickTitle('');
    setQuickError(null);
    setQuickOpen(false);
  };

  const maxWeeklyDay = Math.max(1, ...weeklySummary.days.map((d) => d.count));

  return (
    <div>
      {/* Greeting Header */}
      <header className="pb-10 pt-2 sm:pb-12">
        <div className="qf-caption">{formattedToday}</div>
        <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
          {getGreeting()}, {profile.displayName}.
        </h1>
        <p className="mt-1.5 font-normal text-[var(--text-sage)]">{summaryParts.join(' ')}</p>
      </header>

      {/* Row 1: Today + Coming up */}
      <div className="flex flex-col items-start gap-12 lg:flex-row lg:gap-[72px]">
        {/* Today */}
        <section className="w-full min-w-0 flex-1" aria-labelledby="today-heading">
          <div className="mb-4 flex items-center gap-4">
            <ProgressRing
              value={todayPct}
              size={44}
              label={`${todayPct}% of today done`}
            />
            <div className="min-w-0 flex-1">
              <h2 id="today-heading" className="text-[16px] font-medium leading-6 text-[var(--text-primary)]">
                Today
              </h2>
              <p className="text-[13px] leading-5 text-[var(--text-sage)]">
                {todayTotal === 0
                  ? 'Nothing scheduled yet'
                  : `${todayDoneCount} of ${todayTotal} done`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuickOpen((prev) => !prev);
                setQuickError(null);
              }}
              className="text-[13px] font-medium text-[var(--accent-mint)] transition-colors duration-150 hover:text-[var(--accent-mint-hover)]"
            >
              {quickOpen ? 'Close' : 'Add task'}
            </button>
          </div>

          {quickOpen ? (
            <form
              onSubmit={handleQuickCreate}
              className="mb-3 flex flex-col gap-2.5 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => {
                  setQuickTitle(e.target.value);
                  if (quickError) setQuickError(null);
                }}
                placeholder="Task for today..."
                aria-label="Task title for today"
                autoFocus
                className="qf-inp !h-10 flex-1"
              />
              {subjects.length > 0 ? (
                <select
                  value={quickSubjectId}
                  onChange={(e) => setQuickSubjectId(e.target.value)}
                  aria-label="Subject"
                  className="qf-inp !h-10 sm:w-40"
                >
                  <option value="">General</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              ) : null}
              <button type="submit" className="qf-btn qf-btn-primary !h-10 shrink-0">
                Add
              </button>
            </form>
          ) : null}
          {quickError ? (
            <p className="mb-2 text-[12px] text-[var(--status-danger)]" role="alert">
              {quickError}
            </p>
          ) : null}

          {todayListTasks.length === 0 ? (
            <div className="border-t border-b border-[var(--border-hairline)] py-5">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[14px] text-[var(--text-sage)]">
                  No tasks due today. Enjoy the quiet or plan one item.
                </p>
                {!quickOpen ? (
                  <button
                    type="button"
                    onClick={() => setQuickOpen(true)}
                    className="shrink-0 text-[13px] font-medium text-[var(--accent-mint)] hover:text-[var(--accent-mint-hover)]"
                  >
                    Add task
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="border-b border-[var(--border-hairline)]">
              {todayListTasks.map((task) => {
                const subject = task.subjectId ? subjectMap[task.subjectId] : null;
                const due = task.dueDate ? formatRelativeDue(task.dueDate, todayKey) : null;
                const isOverdue = Boolean(due?.isOverdue && !task.completed);

                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3.5 border-t border-[var(--border-hairline)] py-4"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.completed
                          ? `Mark "${task.title}" incomplete`
                          : `Mark "${task.title}" complete`
                      }
                      aria-pressed={task.completed}
                      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-150 ${
                        task.completed
                          ? 'border-[var(--accent-mint)] bg-[var(--accent-mint)] text-[#171C1B]'
                          : 'border-[var(--border-strong)] bg-transparent hover:border-[var(--accent-mint)]'
                      }`}
                    >
                      {task.completed ? (
                        <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                      ) : null}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      className={`min-w-0 flex-1 truncate text-left text-[14px] transition-colors duration-150 hover:text-[var(--accent-mint)] ${
                        task.completed
                          ? 'text-[var(--text-sage)] line-through'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {task.title}
                    </button>

                    {subject ? (
                      <span className="hidden shrink-0 text-[13px] text-[var(--text-sage)] sm:inline">
                        {subject.name}
                      </span>
                    ) : null}

                    <span
                      className={`w-16 shrink-0 text-right text-[13px] ${
                        task.completed
                          ? 'text-[var(--text-sage)]'
                          : isOverdue
                          ? 'text-[var(--accent-amber)]'
                          : 'text-[var(--text-sage)]'
                      }`}
                    >
                      {task.completed ? 'Done' : isOverdue ? due?.label : 'Today'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Coming up */}
        <section className="w-full shrink-0 lg:w-[320px]" aria-labelledby="coming-up-heading">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 id="coming-up-heading" className="qf-caption">
              Coming up
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="text-[12px] text-[var(--text-sage)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              Calendar
            </button>
          </div>

          {nextDeadlines.length === 0 ? (
            <div className="border-t border-b border-[var(--border-hairline)] py-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[13px] text-[var(--text-sage)]">No upcoming deadlines.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="text-[13px] font-medium text-[var(--accent-mint)] hover:text-[var(--accent-mint-hover)]"
                >
                  View tasks
                </button>
              </div>
            </div>
          ) : (
            <div className="border-b border-[var(--border-hairline)]">
              {nextDeadlines.map((task, idx) => {
                const subject = task.subjectId ? subjectMap[task.subjectId] : null;
                const parsed = task.dueDate ? parseDateKey(task.dueDate) : null;
                const monthShort = task.dueDate
                  ? formatDisplayDate(task.dueDate, { month: 'short' })
                  : '';

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="flex w-full items-center gap-4 border-t border-[var(--border-hairline)] py-3.5 text-left transition-colors duration-150 hover:bg-[var(--bg-surface)]/50"
                  >
                    <div className="w-9 shrink-0 text-center">
                      <div
                        className={`text-[20px] font-medium leading-6 ${
                          idx === 0 ? 'text-[var(--accent-amber)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {parsed?.day ?? '—'}
                      </div>
                      <div className="qf-caption !text-[11px]">{monthShort}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] text-[var(--text-primary)]">
                        {task.title}
                      </div>
                      <div className="truncate text-[13px] text-[var(--text-sage)]">
                        {subject ? subject.name : 'General'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <DashboardCard title="Habit overview" subtitle={todayHabits.length ? `${doneHabits.length} of ${todayHabits.length} complete · ${habitPercent}%` : 'A little progress, at your pace'} action={<button onClick={() => onNavigate('habits')} className="text-xs text-[var(--accent-mint)]">View habits</button>} className="mt-10">
        {todayHabits.length ? <><div className="mb-3 h-1 overflow-hidden rounded bg-[var(--border-hairline)]"><div className="h-full bg-[var(--accent-mint)]" style={{width:`${habitPercent}%`}} /></div><div className="space-y-1">{todayHabits.slice(0,4).map(h => { const checked = completions.some(c=>c.habitId===h.id&&c.date===todayKey); return <div key={h.id} className="flex items-center gap-2 py-1 text-sm"><span className={checked?'text-[var(--accent-mint)]':'text-[var(--text-sage)]'}>{checked?'✓':'○'}</span><span className="truncate">{h.name}</span></div>})}</div></> : <p className="text-sm text-[var(--text-sage)]">No habits scheduled today. Add one when you’re ready.</p>}
      </DashboardCard>

      {/* Row 2: Subjects + This week */}
      <div className="mt-16 flex flex-col gap-12 lg:flex-row lg:gap-[72px]">
        {/* Subjects */}
        <section className="w-full min-w-0 flex-1" aria-labelledby="subjects-summary-heading">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 id="subjects-summary-heading" className="qf-caption">
              Subjects
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('subjects')}
              className="text-[12px] text-[var(--text-sage)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              Manage
            </button>
          </div>

          {subjects.length === 0 ? (
            <div className="border-t border-b border-[var(--border-hairline)] py-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[13px] text-[var(--text-sage)]">No subjects added yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('subjects')}
                  className="text-[13px] font-medium text-[var(--accent-mint)] hover:text-[var(--accent-mint-hover)]"
                >
                  Add subject
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {subjects.slice(0, 5).map((subject) => {
                const subTasks = tasks.filter((t) => t.subjectId === subject.id);
                const done = subTasks.filter((t) => t.completed).length;
                const pct = subTasks.length > 0 ? Math.round((done / subTasks.length) * 100) : 0;

                return (
                  <div key={subject.id} className="flex items-center gap-4 py-2.5">
                    <div className="w-28 shrink-0 truncate text-[14px] text-[var(--text-primary)]">
                      {subject.name}
                    </div>
                    <div className="h-1 flex-1 overflow-hidden rounded-[2px] bg-[var(--border-hairline)]">
                      <div
                        className="h-1 rounded-[2px] bg-[var(--accent-mint)] transition-[width] duration-150 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="w-9 shrink-0 text-right text-[13px] text-[var(--text-sage)]">
                      {pct}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* This week */}
        <section className="w-full shrink-0 lg:w-[320px]" aria-labelledby="this-week-heading">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 id="this-week-heading" className="qf-caption">
              This week
            </h2>
            <span className="text-[12px] text-[var(--text-sage)]">
              {weeklySummary.completedCount} of {weeklySummary.goal} goal
            </span>
          </div>

          <div className="pt-2">
            <div
              className="flex h-[112px] items-end justify-between gap-3"
              role="img"
              aria-label="Tasks completed per day this week"
            >
              {weeklySummary.days.map((day) => {
                const isToday = day.dateKey === todayKey;
                const barHeight =
                  day.count > 0 ? Math.max(14, Math.round((day.count / maxWeeklyDay) * 84)) : 6;

                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-1 flex-col items-center justify-end gap-2"
                    title={`${day.label}: ${day.count} ${day.count === 1 ? 'task' : 'tasks'}`}
                  >
                    <div className="flex h-[88px] w-full items-end justify-center">
                      <div
                        className="w-[22px] rounded-[4px] bg-[var(--accent-mint)] transition-opacity duration-150"
                        style={{
                          height: `${barHeight}px`,
                          opacity: day.count === 0 ? 0.14 : isToday ? 1 : 0.35,
                        }}
                      />
                    </div>
                    <span className="text-[12px] text-[var(--text-sage)]">
                      {day.label.slice(0, 1)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: Study activity heatmap (26 weeks) */}
      <div className="mt-16">
        <ActivityHeatmap
          activityByDate={activityByDate}
          todayKey={todayKey}
          weeksCount={26}
          title="Study activity, last 26 weeks"
        />
      </div>
    </div>
  );
}
