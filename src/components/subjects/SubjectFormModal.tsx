import { useEffect, useId, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { SUBJECT_COLOR_PRESETS, type Subject } from '../../types/study.ts';
import type { SubjectInput } from '../../hooks/useStudyStore.tsx';
import { TextField } from '../ui/FormField.tsx';
import { Modal } from '../ui/Modal.tsx';
import { SubjectBadge } from '../ui/SubjectBadge.tsx';

interface SubjectFormModalProps {
  open: boolean;
  onClose: () => void;
  initialSubject?: Subject | null;
  onSubmit: (input: SubjectInput) => void;
}

export function SubjectFormModal({
  open,
  onClose,
  initialSubject,
  onSubmit,
}: SubjectFormModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(SUBJECT_COLOR_PRESETS[0].hex);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const customColorId = useId();

  useEffect(() => {
    if (open) {
      setName(initialSubject?.name ?? '');
      setColor(initialSubject?.color ?? SUBJECT_COLOR_PRESETS[0].hex);
      setTouched(false);
      setError(null);
    }
  }, [open, initialSubject]);

  const validateName = (value: string): string | null => {
    if (!value.trim()) {
      return 'Please enter a subject name.';
    }
    if (value.trim().length > 48) {
      return 'Subject name must be 48 characters or fewer.';
    }
    return null;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    const nextError = validateName(name);
    if (nextError) {
      setError(nextError);
      return;
    }
    onSubmit({ name: name.trim(), color });
    onClose();
  };

  const isEditing = Boolean(initialSubject);
  const previewSubject: Subject = {
    id: 'preview',
    name: name.trim() || 'Subject Preview',
    color,
    createdAt: '',
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Subject' : 'New Subject'}
      description="Assign a name and color to organize related study tasks."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <TextField
          label="Subject name"
          name="subjectName"
          type="text"
          required
          maxLength={48}
          autoFocus
          value={name}
          onChange={(e) => {
            const next = e.target.value;
            setName(next);
            if (error) setError(validateName(next));
          }}
          onBlur={() => {
            setTouched(true);
            setError(validateName(name));
          }}
          error={touched ? error : null}
          placeholder="e.g., Linear Algebra, Organic Chemistry"
        />

        <fieldset>
          <legend className="text-xs font-medium text-[var(--text-secondary)]">Color</legend>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {SUBJECT_COLOR_PRESETS.map((preset) => {
              const selected = color.toLowerCase() === preset.hex.toLowerCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setColor(preset.hex)}
                  aria-label={`${preset.name} (${preset.hex})`}
                  aria-pressed={selected}
                  className={`flex h-9 w-9 items-center justify-center rounded-[10px] border transition-opacity duration-150 ${
                    selected
                      ? 'border-[var(--text-primary)] ring-2 ring-[var(--accent-mint)]/40'
                      : 'border-[var(--border-hairline)] hover:opacity-90'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                >
                  {selected ? (
                    <Check className="h-4 w-4 text-[#171C1B]" strokeWidth={2.4} aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}

            <label
              htmlFor={customColorId}
              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[13px] text-[var(--text-sage)] hover:text-[var(--text-primary)]"
            >
              <input
                id={customColorId}
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span>Custom</span>
            </label>
          </div>
        </fieldset>

        <div className="flex items-center justify-between rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <span className="text-[12px] text-[var(--text-sage)]">Preview</span>
          <SubjectBadge subject={previewSubject} />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" onClick={onClose} className="qf-btn">
            Cancel
          </button>
          <button type="submit" className="qf-btn qf-btn-primary">
            {isEditing ? 'Save changes' : 'Create subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
