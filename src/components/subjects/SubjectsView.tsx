import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Subject } from '../../types/study.ts';
import { useStudyStore } from '../../hooks/useStudyStore.tsx';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { LoadingState } from '../ui/LoadingState.tsx';
import { SubjectCard } from './SubjectCard.tsx';
import { SubjectFormModal } from './SubjectFormModal.tsx';

export function SubjectsView() {
  const { subjects, tasks, isLoading, addSubject, updateSubject, deleteSubject } = useStudyStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  if (isLoading) {
    return <LoadingState variant="cards" rows={3} label="Loading subjects..." />;
  }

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
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 pb-10 pt-2">
        <div>
          <div className="qf-caption">Courses</div>
          <h1 className="mt-2 text-[28px] font-medium leading-[36px] tracking-[-0.015em] text-[var(--text-primary)]">
            My Subjects
          </h1>
          <p className="mt-1.5 text-[var(--text-sage)]">
            {subjects.length === 0
              ? 'Group assignments and readings by course.'
              : `${subjects.length} ${subjects.length === 1 ? 'subject' : 'subjects'} tracked.`}
          </p>
        </div>

        <button type="button" onClick={openCreate} className="qf-btn">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add subject</span>
        </button>
      </header>

      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects yet"
          description="Create subjects like Calculus, Biology, or Literature to organize your tasks."
          actionLabel="Add subject"
          onAction={openCreate}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const { active, completed } = getCounts(subject.id);
            return (
              <li key={subject.id}>
                <SubjectCard
                  subject={subject}
                  activeCount={active}
                  completedCount={completed}
                  onEdit={openEdit}
                  onDelete={setDeletingSubject}
                />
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
                } will remain in your workspace without a subject.`
              : `Delete "${deletingSubject.name}"?`
            : ''
        }
      />
    </div>
  );
}
