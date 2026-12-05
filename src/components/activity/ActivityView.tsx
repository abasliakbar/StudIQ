import { useState } from 'react';
import type { Task } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ActivityHeatmap } from '../dashboard/ActivityHeatmap.tsx';
import { TaskItem } from '../tasks/TaskItem.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { LoadingState } from '../ui/LoadingState.tsx';

interface ActivityViewProps {
  onEditTask: (task: Task) => void;
}

export function ActivityView({ onEditTask }: ActivityViewProps) {
  const {
    isLoading,
    todayKey,
    subjectMap,
    completedTasks,
    totalCompletedCount,
    currentStreak,
    activityByDate,
    weeklySummary,
    toggleTask,
    deleteTask,
  } = useStudyStore();

  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  if (isLoading) {
    return <LoadingState rows={4} label="Loading activity..." />;
  }

  const activeDaysTotal = Object.values(activityByDate).filter((count) => count > 0).length;

  const stats = [
    {
      label: 'Current streak',
      value: `${currentStreak} ${currentStreak === 1 ? 'day' : 'days'}`,
      highlight: currentStreak > 0,
    },
    {
      label: 'Total completed',
      value: String(totalCompletedCount),
      highlight: false,
    },
    {
      label: 'Active days',
      value: String(activeDaysTotal),
      highlight: false,
    },
    {
      label: 'This week',
      value: `${weeklySummary.completedCount} / ${weeklySummary.goal}`,
      highlight: false,
    },
  ];

  return (
    <div>
      <header className="pb-8 pt-2">
        <div className="qf-caption">History</div>
        <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
          Activity
        </h1>
        <p className="mt-1.5 text-[var(--text-sage)]">
          12-month study consistency, streaks, and completed tasks.
        </p>
      </header>

      {/* Quiet Hairline Metrics Row */}
      <section
        aria-label="Activity summary"
        className="grid grid-cols-2 gap-6 border-t border-b border-[var(--border-hairline)] py-6 sm:grid-cols-4"
      >
        {stats.map((stat) => (
          <div key={stat.label}>
            <div className="qf-caption">{stat.label}</div>
            <div
              className={`mt-2 text-[20px] font-medium leading-7 ${
                stat.highlight ? 'text-[var(--accent-mint)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {stat.value}
            </div>
          </div>
        ))}
      </section>

      {/* 53-week Heatmap */}
      <div className="mt-12">
        <ActivityHeatmap
          activityByDate={activityByDate}
          todayKey={todayKey}
          weeksCount={53}
          title="Study activity, last 12 months"
        />
      </div>

      {/* Completion Log */}
      <section className="mt-12" aria-labelledby="completion-log-heading">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="completion-log-heading" className="qf-caption">
            Completion log
          </h2>
          <span className="text-[12px] text-[var(--text-sage)]">
            {completedTasks.length} {completedTasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {completedTasks.length === 0 ? (
          <EmptyState
            compact
            title="No completed tasks yet"
            description="Check off tasks in Dashboard, Tasks, or Calendar to record your history."
          />
        ) : (
          <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {completedTasks.slice(0, 20).map((task) => (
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
      </section>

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
