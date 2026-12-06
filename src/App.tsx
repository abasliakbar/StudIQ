import { useState } from 'react';
import type { AuthScreen, NavView, Task } from './types/study.ts';
import { StudyProvider, useStudyStore } from './hooks/useStudyStore.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { SubjectsView } from './components/subjects/SubjectsView.tsx';
import { TasksView } from './components/tasks/TasksView.tsx';
import { CalendarView } from './components/calendar/CalendarView.tsx';
import { ActivityView } from './components/activity/ActivityView.tsx';
import { SettingsView } from './components/settings/SettingsView.tsx';
import { HabitsView } from './components/habits/HabitsView.tsx';
import { AuthView } from './components/auth/AuthView.tsx';
import { TaskFormModal } from './components/tasks/TaskFormModal.tsx';

function StudIQApp() {
  const { addTask, updateTask } = useStudyStore();
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [authScreen, setAuthScreen] = useState<AuthScreen | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleGlobalSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeView !== 'tasks') {
      setActiveView('tasks');
    }
  };

  if (authScreen) {
    return (
      <AuthView
        screen={authScreen}
        onChangeScreen={setAuthScreen}
        onBackToWorkspace={() => setAuthScreen(null)}
      />
    );
  }

  return (
    <AppShell
      activeView={activeView}
      searchQuery={searchQuery}
      onSearchChange={handleGlobalSearchChange}
      onSearchSubmit={() => setActiveView('tasks')}
      onNavigate={setActiveView}
      onNewTask={() => openCreateTask()}
      onOpenAuth={setAuthScreen}
      onSelectTask={openEditTask}
    >
      {activeView === 'dashboard' ? (
        <DashboardView
          onNewTask={openCreateTask}
          onEditTask={openEditTask}
          onNavigate={setActiveView}
        />
      ) : null}

      {activeView === 'subjects' ? <SubjectsView /> : null}

      {activeView === 'tasks' ? (
        <TasksView
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewTask={() => openCreateTask()}
          onEditTask={openEditTask}
        />
      ) : null}

      {activeView === 'calendar' ? (
        <CalendarView onNewTask={openCreateTask} onEditTask={openEditTask} />
      ) : null}
      {activeView === 'habits' ? <HabitsView /> : null}

      {activeView === 'activity' ? <ActivityView onEditTask={openEditTask} /> : null}

      {activeView === 'settings' ? <SettingsView onOpenAuth={setAuthScreen} /> : null}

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
      <StudIQApp />
    </StudyProvider>
  );
}

export default App;
