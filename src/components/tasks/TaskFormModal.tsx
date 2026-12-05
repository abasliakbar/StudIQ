import { useEffect, useState, type FormEvent } from 'react';
import type { Task } from '../../types/study.ts';
import { addDays } from '../../utils/date.ts';
import { useStudyStore, type TaskInput } from '../../hooks/useStudyStore.tsx';
import { SelectField, TextareaField, TextField } from '../ui/FormField.tsx';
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
        <TextField
          label="Task title"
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
          error={touched ? error : null}
          placeholder="e.g., Complete Chapter 4 problem set"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="Subject"
            name="subjectId"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">General (no subject)</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </SelectField>

          <TextField
            label="Due date"
            name="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-[var(--text-sage)]">Quick date:</span>
          <button
            type="button"
            onClick={() => setDueDate(todayKey)}
            className={`h-8 rounded-[8px] border px-3 text-[13px] transition-colors duration-150 ${
              dueDate === todayKey
                ? 'border-[var(--accent-mint)] bg-[var(--bg-raised)] text-[var(--accent-mint)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-sage)] hover:text-[var(--text-primary)]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setDueDate(tomorrowKey)}
            className={`h-8 rounded-[8px] border px-3 text-[13px] transition-colors duration-150 ${
              dueDate === tomorrowKey
                ? 'border-[var(--accent-mint)] bg-[var(--bg-raised)] text-[var(--accent-mint)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-sage)] hover:text-[var(--text-primary)]'
            }`}
          >
            Tomorrow
          </button>
          {dueDate ? (
            <button
              type="button"
              onClick={() => setDueDate('')}
              className="h-8 rounded-[8px] border border-[var(--border-hairline)] bg-transparent px-3 text-[13px] text-[var(--text-sage)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              Clear
            </button>
          ) : null}
        </div>

        <TextareaField
          label="Notes"
          name="notes"
          optional
          rows={2}
          maxLength={400}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Chapters, page numbers, or submission details..."
        />

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="qf-btn">
            Cancel
          </button>
          <button type="submit" className="qf-btn qf-btn-primary">
            {isEditing ? 'Save changes' : 'Add task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
