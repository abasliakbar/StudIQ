import { useEffect, useId, useState, type FormEvent } from 'react';
import type { Task } from '../../types/study.ts';
import { addDays } from '../../utils/date.ts';
import { useStudyStore, type TaskInput } from '../../hooks/useStudyStore.tsx';
import { Modal } from '../ui/Modal.tsx';

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  initialTask?: Task | null;
  defaultDueDate?: string | null;
  onSubmit: (input: TaskInput) => void;
}

export function TaskFormModal({
  open,
  onClose,
  initialTask,
  defaultDueDate,
  onSubmit,
}: TaskFormModalProps) {
  const { subjects, todayKey } = useStudyStore();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const titleId = useId();
  const errorId = useId();
  const subjectSelectId = useId();
  const dueDateId = useId();
  const notesId = useId();

  useEffect(() => {
    if (open) {
      setTitle(initialTask?.title ?? '');
      setSubjectId(initialTask?.subjectId ?? '');
      setDueDate(initialTask?.dueDate ?? defaultDueDate ?? '');
      setNotes(initialTask?.notes ?? '');
      setTouched(false);
      setError(null);
    }
  }, [open, initialTask, defaultDueDate]);

  const validateTitle = (value: string): string | null => {
    if (!value.trim()) {
      return 'Please enter a task title.';
    }
    if (value.trim().length > 120) {
      return 'Task title must be 120 characters or fewer.';
    }
    return null;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    const nextError = validateTitle(title);
    if (nextError) {
      setError(nextError);
      return;
    }
    onSubmit({
      title: title.trim(),
      subjectId: subjectId || null,
      dueDate: dueDate || null,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const isEditing = Boolean(initialTask);
  const tomorrowKey = addDays(todayKey, 1);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'New Task'}
      description="Capture an assignment, reading, or study session."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor={titleId} className="block text-xs font-medium text-[#d1d5db]">
            Task title <span aria-hidden="true" className="text-rose-400">*</span>
          </label>
          <input
            id={titleId}
            name="taskTitle"
            type="text"
            required
            maxLength={120}
            autoFocus
            value={title}
            onChange={(e) => {
              const next = e.target.value;
              setTitle(next);
              if (error) setError(validateTitle(next));
            }}
            onBlur={() => {
              setTouched(true);
              setError(validateTitle(title));
            }}
            aria-invalid={touched && error ? 'true' : undefined}
            aria-describedby={touched && error ? errorId : undefined}
            placeholder="e.g., Complete Chapter 4 problem set"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-[#2f3541] bg-[#0e1014] px-3 py-2 text-base text-[#f3f4f6] placeholder:text-[#6b7280] sm:text-sm"
          />
          {touched && error ? (
            <p id={errorId} role="alert" className="mt-1.5 text-xs text-rose-400">
              {error}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={subjectSelectId} className="block text-xs font-medium text-[#d1d5db]">
              Subject
            </label>
            <select
              id={subjectSelectId}
              name="subjectId"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-[#2f3541] bg-[#0e1014] px-3 py-2 text-base text-[#f3f4f6] sm:text-sm"
            >
              <option value="">General (no subject)</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={dueDateId} className="block text-xs font-medium text-[#d1d5db]">
              Due date
            </label>
            <input
              id={dueDateId}
              name="dueDate"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-[#2f3541] bg-[#0e1014] px-3 py-2 text-base text-[#f3f4f6] sm:text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] text-[#9ca3af]">Quick date:</span>
          <button
            type="button"
            onClick={() => setDueDate(todayKey)}
            className={`min-h-7 rounded-md border px-2.5 py-1 text-xs transition-colors ${
              dueDate === todayKey
                ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-300'
                : 'border-[#262a33] bg-[#181b21] text-[#d1d5db] hover:border-[#363c48]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDueDate(tomorrowKey)}
            className={`min-h-7 rounded-md border px-2.5 py-1 text-xs transition-colors ${
              dueDate === tomorrowKey
                ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-300'
                : 'border-[#262a33] bg-[#181b21] text-[#d1d5db] hover:border-[#363c48]'
            }`}
          >
            Tomorrow
          </button>
          {dueDate ? (
            <button
              type="button"
              onClick={() => setDueDate('')}
              className="min-h-7 rounded-md border border-[#262a33] bg-[#181b21] px-2.5 py-1 text-xs text-[#9ca3af] transition-colors hover:text-[#f3f4f6]"
            >
              Clear
            </button>
          ) : null}
        </div>

        <div>
          <label htmlFor={notesId} className="block text-xs font-medium text-[#d1d5db]">
            Notes <span className="font-normal text-[#6b7280]">(optional)</span>
          </label>
          <textarea
            id={notesId}
            name="notes"
            rows={2}
            maxLength={400}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Chapters, page numbers, or submission details..."
            className="mt-1.5 w-full rounded-lg border border-[#2f3541] bg-[#0e1014] px-3 py-2 text-base text-[#f3f4f6] placeholder:text-[#6b7280] sm:text-sm"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-[#363c48] bg-[#181b21] px-4 py-2 text-sm font-medium text-[#e5e7eb] transition-colors hover:bg-[#1e222a]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-10 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
          >
            {isEditing ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
