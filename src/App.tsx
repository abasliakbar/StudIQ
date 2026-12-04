import { useState } from 'react';
import type { NavView, Task } from './types/study.ts';
import { StudyProvider, useStudyStore } from './hooks/useStudyStore.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { TasksView } from './components/tasks/TasksView.tsx';
import { CalendarView } from './components/calendar/CalendarView.tsx';
import { SubjectsView } from './components/subjects/SubjectsView.tsx';
import { TaskFormModal } from './components/tasks/TaskFormModal.tsx';

function StudyFlowApp() {
  const { addTask, updateTask } = useStudyStore();
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultDueDate, setDefaultDueDate] = useState<string | null>(null);

  const openCreateTask = (dueDate?: string) => {
    setEditingTask(null);
    setDefaultDueDate(dueDate ?? null);
    setTaskModalOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setDefaultDueDate(null);
    setTaskModalOpen(true);
  };

  return (
    <AppShell
      activeView={activeView}
      onNavigate={setActiveView}
      onNewTask={() => openCreateTask()}
    >
      {activeView === 'dashboard' ? (
        <DashboardView
          onNewTask={openCreateTask}
          onEditTask={openEditTask}
          onNavigate={setActiveView}
        />
      ) : null}

      {activeView === 'tasks' ? (
        <TasksView onNewTask={() => openCreateTask()} onEditTask={openEditTask} />
      ) : null}

      {activeView === 'calendar' ? (
        <CalendarView onNewTask={openCreateTask} onEditTask={openEditTask} />
      ) : null}

      {activeView === 'subjects' ? <SubjectsView /> : null}

      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        initialTask={editingTask}
        defaultDueDate={defaultDueDate}
        onSubmit={(input) => {
          if (editingTask) {
            updateTask(editingTask.id, input);
          } else {
            addTask(input);
          }
        }}
      />
    </AppShell>
  );
}

export function App() {
  return (
    <StudyProvider>
      <StudyFlowApp />
    </StudyProvider>
  );
}

export default App;
