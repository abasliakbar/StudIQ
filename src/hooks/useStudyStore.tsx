import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Subject, Task } from '../types/study.ts';
import { calculateCurrentStreak, getTodayKey } from '../utils/date.ts';
import {
  readSubjects,
  readTasks,
  STORAGE_KEYS,
  writeSubjects,
  writeTasks,
} from '../utils/storage.ts';

export interface SubjectInput {
  name: string;
  color: string;
}

export interface TaskInput {
  title: string;
  notes?: string;
  subjectId: string | null;
  dueDate: string | null;
}

interface StudyStoreValue {
  subjects: Subject[];
  tasks: Task[];
  todayKey: string;
  subjectMap: Record<string, Subject>;
  todayTasks: Task[];
  overdueTasks: Task[];
  completedTasks: Task[];
  completedTodayCount: number;
  totalCompletedCount: number;
  currentStreak: number;
  activityByDate: Record<string, number>;
  addSubject: (input: SubjectInput) => Subject;
  updateSubject: (id: string, input: SubjectInput) => void;
  deleteSubject: (id: string) => void;
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
}

const StudyStoreContext = createContext<StudyStoreValue | null>(null);

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>(() => readSubjects());
  const [tasks, setTasks] = useState<Task[]>(() => readTasks());
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());

  // Refresh todayKey on window focus or minute tick so midnight rollovers stay accurate
  useEffect(() => {
    const syncToday = () => {
      const next = getTodayKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const interval = window.setInterval(syncToday, 60_000);
    window.addEventListener('focus', syncToday);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncToday);
    };
  }, []);

  // Keep multiple open tabs synchronized
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.SUBJECTS) {
        setSubjects(readSubjects());
      } else if (event.key === STORAGE_KEYS.TASKS) {
        setTasks(readTasks());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    writeSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    writeTasks(tasks);
  }, [tasks]);

  const addSubject = useCallback((input: SubjectInput): Subject => {
    const created: Subject = {
      id: createId(),
      name: input.name.trim(),
      color: input.color,
      createdAt: new Date().toISOString(),
    };
    setSubjects((prev) => [...prev, created]);
    return created;
  }, []);

  const updateSubject = useCallback((id: string, input: SubjectInput) => {
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === id
          ? { ...subject, name: input.name.trim(), color: input.color }
          : subject,
      ),
    );
  }, []);

  const deleteSubject = useCallback((id: string) => {
    setSubjects((prev) => prev.filter((subject) => subject.id !== id));
    setTasks((prev) =>
      prev.map((task) => (task.subjectId === id ? { ...task, subjectId: null } : task)),
    );
  }, []);

  const addTask = useCallback((input: TaskInput): Task => {
    const trimmedNotes = input.notes?.trim();
    const created: Task = {
      id: createId(),
      title: input.title.trim(),
      ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      subjectId: input.subjectId || null,
      dueDate: input.dueDate || null,
      completed: false,
      completedDate: null,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateTask = useCallback((id: string, input: TaskInput) => {
    const trimmedNotes = input.notes?.trim();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          title: input.title.trim(),
          notes: trimmedNotes || undefined,
          subjectId: input.subjectId || null,
          dueDate: input.dueDate || null,
        };
      }),
    );
  }, []);

  const toggleTask = useCallback((id: string) => {
    const currentToday = getTodayKey();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedDate: nextCompleted ? currentToday : null,
        };
      }),
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const subjectMap = useMemo(() => {
    const map: Record<string, Subject> = {};
    for (const subject of subjects) {
      map[subject.id] = subject;
    }
    return map;
  }, [subjects]);

  const activityByDate = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const task of tasks) {
      if (task.completed && task.completedDate) {
        counts[task.completedDate] = (counts[task.completedDate] ?? 0) + 1;
      }
    }
    return counts;
  }, [tasks]);

  const todayTasks = useMemo(
    () => tasks.filter((task) => !task.completed && task.dueDate === todayKey),
    [tasks, todayKey],
  );

  const overdueTasks = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && task.dueDate !== null && task.dueDate < todayKey)
        .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '')),
    [tasks, todayKey],
  );

  const completedTasks = useMemo(
    () =>
      tasks
        .filter((task) => task.completed)
        .sort((a, b) => (b.completedDate ?? '').localeCompare(a.completedDate ?? '')),
    [tasks],
  );

  const completedTodayCount = activityByDate[todayKey] ?? 0;
  const totalCompletedCount = completedTasks.length;
  const currentStreak = useMemo(
    () => calculateCurrentStreak(activityByDate, todayKey),
    [activityByDate, todayKey],
  );

  const value = useMemo<StudyStoreValue>(
    () => ({
      subjects,
      tasks,
      todayKey,
      subjectMap,
      todayTasks,
      overdueTasks,
      completedTasks,
      completedTodayCount,
      totalCompletedCount,
      currentStreak,
      activityByDate,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
    }),
    [
      subjects,
      tasks,
      todayKey,
      subjectMap,
      todayTasks,
      overdueTasks,
      completedTasks,
      completedTodayCount,
      totalCompletedCount,
      currentStreak,
      activityByDate,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
    ],
  );

  return <StudyStoreContext.Provider value={value}>{children}</StudyStoreContext.Provider>;
}

export function useStudyStore(): StudyStoreValue {
  const ctx = useContext(StudyStoreContext);
  if (!ctx) {
    throw new Error('useStudyStore must be used within StudyProvider');
  }
  return ctx;
}
