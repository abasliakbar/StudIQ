import type { Subject, Task } from '../types/study.ts';
import { parseDateKey } from './date.ts';

export const STORAGE_KEYS = {
  SUBJECTS: 'studyflow.v1.subjects',
  TASKS: 'studyflow.v1.tasks',
} as const;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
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
