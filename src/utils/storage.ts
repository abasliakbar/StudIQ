import type { Subject, Task, UserProfile, Habit, HabitCompletion } from '../types/study.ts';
import { parseDateKey } from './date.ts';

export const STORAGE_KEYS = {
  SUBJECTS: 'studiq.v1.subjects',
  TASKS: 'studiq.v1.tasks',
  PROFILE: 'studiq.v1.profile',
  HABITS: 'studiq.v1.habits',
  HABIT_COMPLETIONS: 'studiq.v1.habit-completions',
} as const;

export const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Student',
  email: '',
  academicFocus: 'General Studies',
  weeklyGoal: 10,
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

function getSafeStorage(customStorage?: StorageLike): StorageLike | null {
  if (customStorage) return customStorage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidSubject(value: unknown): value is Subject {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    typeof candidate.color === 'string' &&
    typeof candidate.createdAt === 'string'
  );
}

function isValidTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  const validDueDate =
    candidate.dueDate === null ||
    (typeof candidate.dueDate === 'string' && parseDateKey(candidate.dueDate) !== null);
  const validCompletedDate =
    candidate.completedDate === null ||
    (typeof candidate.completedDate === 'string' && parseDateKey(candidate.completedDate) !== null);

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    (candidate.notes === undefined || typeof candidate.notes === 'string') &&
    (candidate.subjectId === null || typeof candidate.subjectId === 'string') &&
    validDueDate &&
    typeof candidate.completed === 'boolean' &&
    validCompletedDate &&
    typeof candidate.createdAt === 'string'
  );
}

export function readSubjects(customStorage?: StorageLike): Subject[] {
  const storage = getSafeStorage(customStorage);
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.SUBJECTS);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidSubject);
  } catch {
    return [];
  }
}

export function writeSubjects(subjects: Subject[], customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function readTasks(customStorage?: StorageLike): Task[] {
  const storage = getSafeStorage(customStorage);
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEYS.TASKS);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function writeTasks(tasks: Task[], customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

function isValidHabit(value: unknown): value is Habit {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  const schedule = v.schedule as Record<string, unknown> | null;
  return typeof v.id === 'string' && !!v.id && typeof v.name === 'string' && !!v.name.trim() &&
    typeof v.category === 'string' && typeof v.icon === 'string' && typeof v.archived === 'boolean' &&
    typeof v.createdAt === 'string' && !!schedule &&
    (schedule.kind === 'daily' || (schedule.kind === 'weekly' && Array.isArray(schedule.weekdays) && schedule.weekdays.length > 0 && schedule.weekdays.every(d => Number.isInteger(d) && d >= 0 && d <= 6)));
}
function isValidCompletion(value: unknown): value is HabitCompletion {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.habitId === 'string' && !!v.habitId && typeof v.date === 'string' && parseDateKey(v.date) !== null;
}
export function readHabits(storage?: StorageLike): Habit[] {
  const safe = getSafeStorage(storage); if (!safe) return [];
  try { const raw=safe.getItem(STORAGE_KEYS.HABITS); const parsed:unknown=raw?JSON.parse(raw):[]; return Array.isArray(parsed)?parsed.filter(isValidHabit):[]; } catch { return []; }
}
export function writeHabits(value: Habit[], storage?: StorageLike): void { const safe=getSafeStorage(storage); try { safe?.setItem(STORAGE_KEYS.HABITS,JSON.stringify(value)); } catch {} }
export function readHabitCompletions(storage?: StorageLike): HabitCompletion[] {
  const safe=getSafeStorage(storage); if(!safe)return[];
  try { const raw=safe.getItem(STORAGE_KEYS.HABIT_COMPLETIONS); const parsed:unknown=raw?JSON.parse(raw):[]; if(!Array.isArray(parsed))return[]; const unique=new Map<string,HabitCompletion>(); for(const item of parsed) if(isValidCompletion(item)) unique.set(`${item.habitId}:${item.date}`,item); return [...unique.values()]; } catch { return []; }
}
export function writeHabitCompletions(value: HabitCompletion[], storage?: StorageLike): void { const safe=getSafeStorage(storage); try { safe?.setItem(STORAGE_KEYS.HABIT_COMPLETIONS,JSON.stringify(value)); } catch {} }

export function readProfile(customStorage?: StorageLike): UserProfile {
  const storage = getSafeStorage(customStorage);
  if (!storage) return DEFAULT_PROFILE;
  try {
    const raw = storage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PROFILE;
    const candidate = parsed as Record<string, unknown>;
    return {
      displayName:
        typeof candidate.displayName === 'string' && candidate.displayName.trim()
          ? candidate.displayName.trim()
          : DEFAULT_PROFILE.displayName,
      email: typeof candidate.email === 'string' ? candidate.email.trim() : DEFAULT_PROFILE.email,
      academicFocus:
        typeof candidate.academicFocus === 'string' && candidate.academicFocus.trim()
          ? candidate.academicFocus.trim()
          : DEFAULT_PROFILE.academicFocus,
      weeklyGoal:
        typeof candidate.weeklyGoal === 'number' &&
        Number.isFinite(candidate.weeklyGoal) &&
        candidate.weeklyGoal >= 1 &&
        candidate.weeklyGoal <= 100
          ? Math.round(candidate.weeklyGoal)
          : DEFAULT_PROFILE.weeklyGoal,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function writeProfile(profile: UserProfile, customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function clearAllStudyStorage(customStorage?: StorageLike): void {
  const storage = getSafeStorage(customStorage);
  if (!storage) return;
  try {
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(STORAGE_KEYS.SUBJECTS);
      storage.removeItem(STORAGE_KEYS.TASKS);
      storage.removeItem(STORAGE_KEYS.PROFILE);
    } else {
      storage.setItem(STORAGE_KEYS.SUBJECTS, '[]');
      storage.setItem(STORAGE_KEYS.TASKS, '[]');
      storage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
    }
  } catch {
    // Ignore storage errors gracefully
  }
}
