import type { Subject, Task, UserProfile } from '../types/study.ts';
import {
  clearAllStudyStorage,
  readProfile,
  readSubjects,
  readTasks,
  writeProfile,
  writeSubjects,
  writeTasks,
} from '../utils/storage.ts';

/**
 * Repository contract separating UI state from storage implementation.
 * Phase 1 uses LocalStorage; Phase 2 will swap in a Supabase-backed adapter.
 */
export interface StudyRepository {
  readonly mode: 'local';
  loadSubjects(): Subject[];
  saveSubjects(subjects: Subject[]): void;
  loadTasks(): Task[];
  saveTasks(tasks: Task[]): void;
  loadProfile(): UserProfile;
  saveProfile(profile: UserProfile): void;
  clearWorkspace(): void;
}

export const localStudyRepository: StudyRepository = {
  mode: 'local',
  loadSubjects: () => readSubjects(),
  saveSubjects: (subjects) => writeSubjects(subjects),
  loadTasks: () => readTasks(),
  saveTasks: (tasks) => writeTasks(tasks),
  loadProfile: () => readProfile(),
  saveProfile: (profile) => writeProfile(profile),
  clearWorkspace: () => clearAllStudyStorage(),
};
