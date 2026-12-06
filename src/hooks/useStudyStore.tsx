import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Subject, Task, UserProfile, Habit, HabitCompletion } from '../types/study.ts';
import { localStudyRepository } from '../services/dataClient.ts';
import {
  addDays,
  calculateCurrentStreak,
  formatDisplayDate,
  getTodayKey,
} from '../utils/date.ts';
import { DEFAULT_PROFILE, STORAGE_KEYS } from '../utils/storage.ts';
import { readHabits, readHabitCompletions, writeHabits, writeHabitCompletions } from '../utils/storage.ts';
import { toggleCompletion } from '../utils/habits.ts';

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

export interface WeeklyDayActivity {
  dateKey: string;
  label: string;
  count: number;
}

export interface WeeklySummary {
  days: WeeklyDayActivity[];
  completedCount: number;
  activeDaysCount: number;
  goal: number;
}

interface StudyStoreValue {
  habits: Habit[]; completions: HabitCompletion[];
  saveHabit: (input: Partial<Habit> & Pick<Habit,'name'|'category'|'icon'|'schedule'|'archived'>) => void;
  toggleHabitCompletion: (habitId:string,date:string)=>void; deleteHabit:(id:string)=>void; setHabitState:(id:string,patch:Partial<Pick<Habit,'archived'|'pausedAt'>>)=>void;
  subjects: Subject[];
  tasks: Task[];
  profile: UserProfile;
  isLoading: boolean;
  todayKey: string;
  subjectMap: Record<string, Subject>;
  todayTasks: Task[];
  overdueTasks: Task[];
  upcomingTasks: Task[];
  completedTasks: Task[];
  completedTodayCount: number;
  totalCompletedCount: number;
  currentStreak: number;
  activityByDate: Record<string, number>;
  weeklySummary: WeeklySummary;
  addSubject: (input: SubjectInput) => Subject;
  updateSubject: (id: string, input: SubjectInput) => void;
  deleteSubject: (id: string) => void;
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, input: TaskInput) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateProfile: (next: Partial<UserProfile>) => void;
  clearWorkspace: () => void;
}

const StudyStoreContext = createContext<StudyStoreValue | null>(null);

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>(() => localStudyRepository.loadSubjects());
  const [tasks, setTasks] = useState<Task[]>(() => localStudyRepository.loadTasks());
  const [profile, setProfile] = useState<UserProfile>(() => localStudyRepository.loadProfile());
  const [habits,setHabits]=useState<Habit[]>(()=>readHabits());
  const [completions,setCompletions]=useState<HabitCompletion[]>(()=>readHabitCompletions());
  useEffect(()=>{writeHabits(habits);},[habits]);
  useEffect(()=>{writeHabitCompletions(completions);},[completions]);
  const saveHabit=useCallback((input: Partial<Habit> & Pick<Habit,'name'|'category'|'icon'|'schedule'|'archived'>)=>setHabits(prev=>{const id=input.id??createId(),old=prev.find(h=>h.id===id);const next={...old,id,name:input.name.trim(),description:input.description,category:input.category,icon:input.icon,schedule:input.schedule,archived:input.archived,createdAt:old?.createdAt??new Date().toISOString()};return old?prev.map(h=>h.id===id?next:h):[next,...prev];}),[]);
  const toggleHabitCompletion=useCallback((habitId:string,date:string)=>setCompletions(prev=>toggleCompletion(prev,habitId,date)),[]);
  const deleteHabit=useCallback((id:string)=>setHabits(p=>p.filter(h=>h.id!==id)),[]);
  const setHabitState=useCallback((id:string,patch:Partial<Pick<Habit,'archived'|'pausedAt'>>)=>setHabits(p=>p.map(h=>h.id===id?{...h,...patch}:h)),[]);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const isLoading = false;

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
        setSubjects(localStudyRepository.loadSubjects());
      } else if (event.key === STORAGE_KEYS.TASKS) {
        setTasks(localStudyRepository.loadTasks());
      } else if (event.key === STORAGE_KEYS.PROFILE) {
        setProfile(localStudyRepository.loadProfile());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    localStudyRepository.saveSubjects(subjects);
  }, [subjects]);

  useEffect(() => {
    localStudyRepository.saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    localStudyRepository.saveProfile(profile);
  }, [profile]);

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

  const updateProfile = useCallback((next: Partial<UserProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...next,
      displayName:
        next.displayName !== undefined
          ? next.displayName.trim() || DEFAULT_PROFILE.displayName
          : prev.displayName,
      email: next.email !== undefined ? next.email.trim() : prev.email,
      academicFocus:
        next.academicFocus !== undefined
          ? next.academicFocus.trim() || DEFAULT_PROFILE.academicFocus
          : prev.academicFocus,
      weeklyGoal:
        next.weeklyGoal !== undefined
          ? Math.min(100, Math.max(1, Math.round(next.weeklyGoal)))
          : prev.weeklyGoal,
    }));
  }, []);

  const clearWorkspace = useCallback(() => {
    localStudyRepository.clearWorkspace();
    setSubjects([]);
    setTasks([]);
    setProfile(DEFAULT_PROFILE);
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

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && task.dueDate !== null && task.dueDate > todayKey)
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

  const weeklySummary = useMemo<WeeklySummary>(() => {
    const days: WeeklyDayActivity[] = [];
    let completedCount = 0;
    let activeDaysCount = 0;
    for (let offset = -6; offset <= 0; offset += 1) {
      const dateKey = addDays(todayKey, offset);
      const count = activityByDate[dateKey] ?? 0;
      completedCount += count;
      if (count > 0) activeDaysCount += 1;
      days.push({
        dateKey,
        label: formatDisplayDate(dateKey, { weekday: 'short' }),
        count,
      });
    }
    return {
      days,
      completedCount,
      activeDaysCount,
      goal: profile.weeklyGoal,
    };
  }, [activityByDate, todayKey, profile.weeklyGoal]);

  const value = useMemo<StudyStoreValue>(
    () => ({
      subjects,
      habits,completions,saveHabit,toggleHabitCompletion,deleteHabit,
      setHabitState,
      tasks,
      profile,
      isLoading,
      todayKey,
      subjectMap,
      todayTasks,
      overdueTasks,
      upcomingTasks,
      completedTasks,
      completedTodayCount,
      totalCompletedCount,
      currentStreak,
      activityByDate,
      weeklySummary,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      updateProfile,
      clearWorkspace,
    }),
    [
      subjects,
      habits,completions,saveHabit,toggleHabitCompletion,deleteHabit,
      setHabitState,
      tasks,
      profile,
      isLoading,
      todayKey,
      subjectMap,
      todayTasks,
      overdueTasks,
      upcomingTasks,
      completedTasks,
      completedTodayCount,
      totalCompletedCount,
      currentStreak,
      activityByDate,
      weeklySummary,
      addSubject,
      updateSubject,
      deleteSubject,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      updateProfile,
      clearWorkspace,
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
