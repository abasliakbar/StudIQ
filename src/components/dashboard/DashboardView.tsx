import { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  CircleCheckBig,
  Flame,
  ListTodo,
  Plus,
} from 'lucide-react';
import type { NavView, Task } from '../../types/study.ts';
import { formatDisplayDate } from '../../utils/date.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { TaskRow } from '../tasks/TaskRow.tsx';
import { ActivityHeatmap } from './ActivityHeatmap.tsx';
import { StatCard } from './StatCard.tsx';

interface DashboardViewProps {
  onNewTask: (defaultDueDate?: string) => void;
  onEditTask: (task: Task) => void;
  onNavigate: (view: NavView) => void;
}

export function DashboardView({
  onNewTask,
  onEditTask,
  onNavigate,
}: DashboardViewProps) {
  const {
    tasks,
    subjectMap,
    todayKey,
    todayTasks,
    overdueTasks,
    completedTasks,
    completedTodayCount,
    totalCompletedCount,
    currentStreak,
    activityByDate,
    toggleTask,
    deleteTask,
  } = useStudyStore();

  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const focusTasks = [...overdueTasks, ...todayTasks];
  const pendingTotal = tasks.filter((t) => !t.completed).length;
  const recentCompleted = completedTasks.slice(0, 6);
  const formattedToday = formatDisplayDate(todayKey, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      <section aria-label="Study statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Due Today"
          value={todayTasks.length}
          helper={
            overdueTasks.length > 0
              ? `+ ${overdueTasks.length} overdue`
              : `${pendingTotal} total pending`
          }
          icon={CalendarCheck}
          accentClass="text-indigo-400 bg-indigo-500/10 border-indigo-500/20"
        />
        <StatCard
          label="Completed Today"
          value={completedTodayCount}
          helper={formattedToday}
          icon={CheckCircle2}
          accentClass="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
        />
        <StatCard
          label="Total Completed"
          value={totalCompletedCount}
          helper={
            tasks.length > 0
              ? `${Math.round((totalCompletedCount / tasks.length) * 100)}% completion rate`
              : 'No tasks recorded yet'
          }
          icon={CircleCheckBig}
          accentClass="text-sky-400 bg-sky-500/10 border-sky-500/20"
        />
        <StatCard
          label="Study Streak"
          value={`${currentStreak}d`}
          helper={
            currentStreak > 0 ? 'Consecutive active days' : 'Complete a task to start'
          }
          icon={Flame}
          accentClass="text-amber-400 bg-amber-500/10 border-amber-500/20"
        />
      </section>

      {/* 12-Month Activity Heatmap */}
      <ActivityHeatmap activityByDate={activityByDate} todayKey={todayKey} />

      {/* Today's Tasks + Completed Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Today's Focus */}
        <section
          aria-labelledby="todays-tasks-heading"
          className="space-y-3 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="todays-tasks-heading" className="text-sm font-semibold text-[#f3f4f6]">
                Today&apos;s Tasks
              </h2>
              <p className="text-xs text-[#9ca3af]">
                {focusTasks.length === 0
                  ? 'Nothing due today or overdue'
                  : `${focusTasks.length} ${
                      focusTasks.length === 1 ? 'task' : 'tasks'
                    } scheduled for today or overdue`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNewTask(todayKey)}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#262a33] bg-[#121418] px-3 py-1.5 text-xs font-medium text-[#e5e7eb] transition-colors hover:border-[#363c48] hover:bg-[#181b21]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add for today</span>
            </button>
          </div>

          {focusTasks.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="All clear for today"
              description="Add a task due today to keep your daily momentum going, or review all tasks."
              actionLabel="Add a task for today"
              onAction={() => onNewTask(todayKey)}
            />
          ) : (
            <ul className="space-y-2">
              {focusTasks.map((task) => (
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
        </section>

        {/* Completed Tasks */}
        <section
          aria-labelledby="completed-tasks-heading"
          className="space-y-3 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="completed-tasks-heading" className="text-sm font-semibold text-[#f3f4f6]">
                Completed Tasks
              </h2>
              <p className="text-xs text-[#9ca3af]">
                {completedTasks.length === 0
                  ? 'Finished tasks will appear here'
                  : `Showing latest ${recentCompleted.length} of ${completedTasks.length}`}
              </p>
            </div>

            {completedTasks.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-indigo-400 transition-colors hover:bg-indigo-500/10 hover:text-indigo-300"
              >
                <span>View all</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {completedTasks.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No completed tasks yet"
              description="Check off any task when you finish studying to log progress and build your streak."
            />
          ) : (
            <ul className="space-y-2">
              {recentCompleted.map((task) => (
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
        </section>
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
