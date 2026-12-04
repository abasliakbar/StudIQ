export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  subjectId: string | null;
  dueDate: string | null; // Location-agnostic local calendar date "YYYY-MM-DD"
  completed: boolean;
  completedDate: string | null; // Location-agnostic local calendar date "YYYY-MM-DD"
  createdAt: string;
}

export type NavView = 'dashboard' | 'tasks' | 'calendar' | 'subjects';

export interface SubjectColorPreset {
  name: string;
  hex: string;
}

export const SUBJECT_COLOR_PRESETS: readonly SubjectColorPreset[] = [
  { name: 'Indigo', hex: '#6366f1' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Sky', hex: '#0ea5e9' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Teal', hex: '#14b8a6' },
  { name: 'Orange', hex: '#f97316' },
] as const;
