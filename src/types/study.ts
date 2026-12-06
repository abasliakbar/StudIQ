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

export interface UserProfile {
  displayName: string;
  email: string;
  academicFocus: string;
  weeklyGoal: number;
}

export type HabitSchedule = { kind: 'daily' } | { kind: 'weekly'; weekdays: number[] };
export interface Habit { id: string; name: string; description?: string; category: string; icon: string; schedule: HabitSchedule; archived: boolean; pausedAt?: string | null; createdAt: string; }
export interface HabitCompletion { habitId: string; date: string; }

export type NavView =
  | 'dashboard'
  | 'subjects'
  | 'tasks'
  | 'calendar'
  | 'habits'
  | 'activity'
  | 'settings';

export type AuthScreen = 'sign-in' | 'sign-up' | 'forgot-password' | 'update-password';

export interface SubjectColorPreset {
  name: string;
  hex: string;
}

export const SUBJECT_COLOR_PRESETS: readonly SubjectColorPreset[] = [
  { name: 'Mint', hex: '#B6D7C5' },
  { name: 'Amber', hex: '#D6B47A' },
  { name: 'Sage', hex: '#8EA89A' },
  { name: 'Moss', hex: '#7FA68A' },
  { name: 'Slate', hex: '#8CA3B0' },
  { name: 'Terracotta', hex: '#C98A78' },
  { name: 'Ochre', hex: '#C4A66A' },
  { name: 'Eucalyptus', hex: '#667970' },
] as const;
