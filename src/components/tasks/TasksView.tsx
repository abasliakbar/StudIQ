import { useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { Task } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { LoadingState } from '../ui/LoadingState.tsx';
import { TaskItem } from './TaskItem.tsx';

type StatusFilter = 'all' | 'active' | 'completed';

interface TasksViewProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
}

export function TasksView({
  searchQuery,
  onSearchChange,
  onNewTask,
  onEditTask,
}: TasksViewProps) {
  const { tasks, subjects, subjectMap, isLoading, todayKey, toggleTask, deleteTask } =
    useStudyStore();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const searchId = useId();
  const subjectFilterId = useId();

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
        if (subjectFilter === 'unassigned' && task.subjectId !== null) return false;
        if (
          subjectFilter !== 'all' &&
          subjectFilter !== 'unassigned' &&
          task.subjectId !== subjectFilter
        ) {
          return false;
        }
        if (normalizedQuery) {
          const subjectName = task.subjectId ? (subjectMap[task.subjectId]?.name ?? '') : '';
          const haystack = `${task.title} ${task.notes ?? ''} ${subjectName}`.toLowerCase();
          if (!haystack.includes(normalizedQuery)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.completed) {
          if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
          if (a.dueDate) return -1;
          if (b.dueDate) return 1;
          return b.createdAt.localeCompare(a.createdAt);
        }
        return (b.completedDate ?? '').localeCompare(a.completedDate ?? '');
      });
  }, [tasks, statusFilter, subjectFilter, searchQuery, subjectMap]);

  if (isLoading) {
    return <LoadingState rows={4} label="Loading tasks..." />;
  }

  const activeCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.length - activeCount;
  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || subjectFilter !== 'all';

  return (
    <div>
      <header className="pb-8 pt-2">
        <div className="qf-caption">Workspace</div>
        <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
          Tasks
        </h1>
        <p className="mt-1.5 text-[var(--text-sage)]">
          {tasks.length === 0
            ? 'All assignments, readings, and study milestones in one place.'
            : `${activeCount} active · ${completedCount} completed.`}
        </p>
      </header>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs" role="search">
          <label htmlFor={searchId} className="visually-hidden">
            Filter tasks
          </label>
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by title, notes, or subject"
            className="qf-inp !h-10 pr-8"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[var(--text-sage)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1"
          >
            {(['all', 'active', 'completed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={statusFilter === status}
                className={`h-8 rounded-[6px] px-3 text-[13px] capitalize transition-colors duration-150 ${
                  statusFilter === status
                    ? 'bg-[var(--bg-raised)] text-[var(--text-primary)]'
                    : 'text-[var(--text-sage)] hover:text-[var(--text-primary)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor={subjectFilterId} className="visually-hidden">
              Filter by subject
            </label>
            <select
              id={subjectFilterId}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="qf-inp !h-10 !w-auto min-w-[140px]"
            >
              <option value="all">All subjects</option>
              <option value="unassigned">General</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Add your first study task to start tracking deadlines and progress."
          actionLabel="New task"
          onAction={onNewTask}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="Clear your search or adjust the status and subject filters."
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={
            hasActiveFilters
              ? () => {
                  onSearchChange('');
                  setStatusFilter('all');
                  setSubjectFilter('all');
                }
              : undefined
          }
        />
      ) : (
        <ul className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
          {filteredTasks.map((task) => (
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
