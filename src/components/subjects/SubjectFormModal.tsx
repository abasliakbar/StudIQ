import { useEffect, useId, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import { SUBJECT_COLOR_PRESETS, type Subject } from '../../types/study.ts';
import type { SubjectInput } from '../../hooks/useStudyStore.tsx';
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

  const nameId = useId();
  const errorId = useId();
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
        <div>
          <label htmlFor={nameId} className="block text-xs font-medium text-[#d1d5db]">
            Subject name <span aria-hidden="true" className="text-rose-400">*</span>
          </label>
          <input
            id={nameId}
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
            aria-invalid={touched && error ? 'true' : undefined}
            aria-describedby={touched && error ? errorId : undefined}
            placeholder="e.g., Linear Algebra, Organic Chemistry"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-[#2f3541] bg-[#0e1014] px-3 py-2 text-base text-[#f3f4f6] placeholder:text-[#6b7280] sm:text-sm"
          />
          {touched && error ? (
            <p id={errorId} role="alert" className="mt-1.5 text-xs text-rose-400">
              {error}
            </p>
          ) : null}
        </div>

        <fieldset>
          <legend className="text-xs font-medium text-[#d1d5db]">Color</legend>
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
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-transform ${
                    selected
                      ? 'scale-105 border-white/80 ring-2 ring-indigo-400/50'
                      : 'border-[#2f3541] hover:border-[#4b5563]'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                >
                  {selected ? <Check className="h-4 w-4 text-white drop-shadow" aria-hidden="true" /> : null}
                </button>
              );
            })}

            <label
              htmlFor={customColorId}
              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#2f3541] bg-[#0e1014] px-2.5 py-1.5 text-xs text-[#d1d5db] hover:border-[#4b5563]"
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

        <div className="flex items-center justify-between rounded-lg border border-[#262a33] bg-[#0e1014] px-3 py-2.5">
          <span className="text-xs text-[#9ca3af]">Badge preview</span>
          <SubjectBadge subject={previewSubject} />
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
            {isEditing ? 'Save Changes' : 'Create Subject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
