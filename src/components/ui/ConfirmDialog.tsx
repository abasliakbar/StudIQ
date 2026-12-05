import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal.tsx';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Delete',
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-subtle)] text-[var(--status-danger)]">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="qf-btn"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[var(--status-danger-border)] bg-[var(--status-danger-subtle)] px-[18px] text-[14px] font-medium text-[var(--status-danger)] transition-colors duration-150 hover:bg-[var(--status-danger)] hover:text-[#171C1B]"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
