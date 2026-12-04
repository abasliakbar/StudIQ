import { useId, useMemo, useState } from 'react';
import { CheckSquare, Plus, Search } from 'lucide-react';
import type { Task } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { TaskRow } from './TaskRow.tsx';

type StatusFilter = 'all' | 'active' | 'completed';

interface TasksViewProps {
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
}

export function TasksView({ onNewTask, onEditTask }: TasksViewProps) {
  const { tasks, subjects, subjectMap, todayKey, toggleTask, deleteTask } = useStudyStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const searchId = useId();
  const subjectFilterId = useId();

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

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
  }, [tasks, statusFilter, subjectFilter, query, subjectMap]);

  const hasActiveFilters =
    query.trim().length > 0 || statusFilter !== 'all' || subjectFilter !== 'all';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#262a33] bg-[#121418] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <search className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="visually-hidden">
              Search tasks
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks..."
              className="min-h-10 w-full rounded-lg border border-[#262a33] bg-[#0e1014] pl-9 pr-3 text-base text-[#f3f4f6] placeholder:text-[#6b7280] sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex rounded-lg border border-[#262a33] bg-[#0e1014] p-0.5"
            >
              {(['all', 'active', 'completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  aria-pressed={statusFilter === status}
                  className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                    statusFilter === status
                      ? 'bg-[#1e222a] text-[#f3f4f6]'
                      : 'text-[#9ca3af] hover:text-[#e5e7eb]'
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
                className="min-h-9 rounded-lg border border-[#262a33] bg-[#0e1014] px-2.5 py-1.5 text-xs text-[#e5e7eb]"
              >
                <option value="all">All subjects</option>
                <option value="unassigned">General (no subject)</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </search>

        <button
          type="button"
          onClick={onNewTask}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Results */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks created yet"
          description="Add your first study task, assign a subject, and set a due date to start tracking your progress."
          actionLabel="Create your first task"
          onAction={onNewTask}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching tasks"
          description="Try clearing your search or switching the status and subject filters."
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={
            hasActiveFilters
              ? () => {
                  setQuery('');
                  setStatusFilter('all');
                  setSubjectFilter('all');
                }
              : undefined
          }
        />
      ) : (
        <ul className="space-y-2">
          {filteredTasks.map((task) => (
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
