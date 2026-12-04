import { useState } from 'react';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Subject } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { SubjectFormModal } from './SubjectFormModal.tsx';

export function SubjectsView() {
  const { subjects, tasks, addSubject, updateSubject, deleteSubject } = useStudyStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const openCreate = () => {
    setEditingSubject(null);
    setModalOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setModalOpen(true);
  };

  const getCounts = (subjectId: string) => {
    let active = 0;
    let completed = 0;
    for (const task of tasks) {
      if (task.subjectId !== subjectId) continue;
      if (task.completed) completed += 1;
      else active += 1;
    }
    return { active, completed, total: active + completed };
  };

  const deletingCount = deletingSubject ? getCounts(deletingSubject.id).total : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-medium text-[#e5e7eb]">
            Your Subjects{' '}
            <span className="ml-1 text-xs font-normal tabular-nums text-[#9ca3af]">
              ({subjects.length})
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-[#9ca3af]">
            Color-code courses and study tracks to filter tasks and spot deadlines at a glance.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Subject</span>
        </button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Create subjects like Calculus, Biology, or Algorithms with custom colors to organize your study tasks."
          actionLabel="Create your first subject"
          onAction={openCreate}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const { active, completed } = getCounts(subject.id);
            return (
              <li
                key={subject.id}
                className="group relative flex flex-col justify-between rounded-xl border border-[#262a33] bg-[#121418] p-4 transition-colors hover:border-[#363c48]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full ring-2 ring-white/10"
                      style={{ backgroundColor: subject.color }}
                      aria-hidden="true"
                    />
                    <h3 className="truncate text-sm font-semibold text-[#f3f4f6]">
                      {subject.name}
                    </h3>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(subject)}
                      aria-label={`Edit ${subject.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9ca3af] transition-colors hover:bg-[#1e222a] hover:text-[#f3f4f6]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingSubject(subject)}
                      aria-label={`Delete ${subject.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9ca3af] transition-colors hover:bg-rose-500/15 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 border-t border-[#20242d] pt-3 text-xs text-[#9ca3af]">
                  <span className="tabular-nums">
                    <strong className="font-medium text-[#e5e7eb]">{active}</strong> active
                  </span>
                  <span aria-hidden="true" className="text-[#363c48]">
                    •
                  </span>
                  <span className="tabular-nums">
                    <strong className="font-medium text-[#e5e7eb]">{completed}</strong> completed
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <SubjectFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialSubject={editingSubject}
        onSubmit={(input) => {
          if (editingSubject) {
            updateSubject(editingSubject.id, input);
          } else {
            addSubject(input);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={() => {
          if (deletingSubject) deleteSubject(deletingSubject.id);
        }}
        title="Delete Subject"
        message={
          deletingSubject
            ? deletingCount > 0
              ? `Delete "${deletingSubject.name}"? ${deletingCount} assigned ${
                  deletingCount === 1 ? 'task' : 'tasks'
                } will remain intact and move to General.`
              : `Delete "${deletingSubject.name}"? This action cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
