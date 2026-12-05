import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface BaseFieldProps {
  label: string;
  error?: string | null;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
}

const CONTROL_BASE =
  'mt-1.5 w-full rounded-[8px] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-sage)] transition-colors duration-150 focus:outline-2 focus:outline-offset-1';

function getControlBorderClass(hasError: boolean): string {
  return hasError
    ? 'border-[var(--status-danger)] focus:outline-[var(--status-danger)]'
    : 'border-[var(--border-hairline)] focus:outline-[var(--accent-mint)]';
}

interface TextFieldProps
  extends BaseFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  leadingIcon?: ReactNode;
  trailingAction?: ReactNode;
}

export function TextField({
  label,
  error,
  hint,
  required,
  optional,
  className = '',
  leadingIcon,
  trailingAction,
  id: providedId,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const errorId = useId();
  const hintId = useId();
  const id = providedId ?? generatedId;
  const hasError = Boolean(error);

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-[var(--text-secondary)]">
        {label}{' '}
        {required ? (
          <span aria-hidden="true" className="text-[var(--status-danger)]">
            *
          </span>
        ) : null}
        {optional ? (
          <span className="font-normal text-[var(--text-muted)]"> (optional)</span>
        ) : null}
      </label>
      <div className="relative">
        {leadingIcon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 mt-[3px] -translate-y-1/2 text-[var(--text-muted)]">
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={id}
          required={required}
          aria-invalid={hasError ? 'true' : undefined}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          className={`${CONTROL_BASE} min-h-11 ${getControlBorderClass(hasError)} ${
            leadingIcon ? 'pl-10' : ''
          } ${trailingAction ? 'pr-10' : ''}`}
          {...inputProps}
        />
        {trailingAction ? (
          <div className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2">
            {trailingAction}
          </div>
        ) : null}
      </div>
      {hasError ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-xs text-[var(--text-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface SelectFieldProps
  extends BaseFieldProps,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  children: ReactNode;
}

export function SelectField({
  label,
  error,
  hint,
  required,
  className = '',
  id: providedId,
  children,
  ...selectProps
}: SelectFieldProps) {
  const generatedId = useId();
  const errorId = useId();
  const id = providedId ?? generatedId;
  const hasError = Boolean(error);

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-[var(--text-secondary)]">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-[var(--status-danger)]">
            {' '}
            *
          </span>
        ) : null}
      </label>
      <select
        id={id}
        required={required}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={`${CONTROL_BASE} min-h-11 ${getControlBorderClass(hasError)}`}
        {...selectProps}
      >
        {children}
      </select>
      {hasError ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

interface TextareaFieldProps
  extends BaseFieldProps,
    Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {}

export function TextareaField({
  label,
  error,
  hint,
  optional,
  className = '',
  id: providedId,
  ...textareaProps
}: TextareaFieldProps) {
  const generatedId = useId();
  const errorId = useId();
  const id = providedId ?? generatedId;
  const hasError = Boolean(error);

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-[var(--text-secondary)]">
        {label}
        {optional ? (
          <span className="font-normal text-[var(--text-muted)]"> (optional)</span>
        ) : null}
      </label>
      <textarea
        id={id}
        aria-invalid={hasError ? 'true' : undefined}
        aria-describedby={hasError ? errorId : undefined}
        className={`${CONTROL_BASE} ${getControlBorderClass(hasError)}`}
        {...textareaProps}
      />
      {hasError ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
