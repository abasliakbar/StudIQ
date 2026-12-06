import type { Habit, HabitCompletion, Subject, Task } from '../types/study.ts';
import { supabase } from './supabase.ts';

/** Supabase-backed study data access. RLS remains the access boundary; user_id is also
 * supplied explicitly on every insert/upsert so records are always account-owned. */
export interface StudyData {
  subjects: Subject[];
  tasks: Task[];
  habits: Habit[];
  completions: HabitCompletion[];
}

const fail = (error: { message: string } | null) => { if (error) throw new Error(error.message); };

export async function fetchStudyData(userId: string): Promise<StudyData> {
  const [subjects, tasks, habits, completions] = await Promise.all([
    supabase.from('subjects').select('*').eq('user_id', userId),
    supabase.from('tasks').select('*').eq('user_id', userId),
    supabase.from('habits').select('*').eq('user_id', userId),
    supabase.from('habit_completions').select('*').eq('user_id', userId),
  ]);
  fail(subjects.error); fail(tasks.error); fail(habits.error); fail(completions.error);
  return {
    subjects: (subjects.data ?? []).map((r: any) => ({ id: r.id, name: r.name, color: r.color, createdAt: r.created_at })),
    tasks: (tasks.data ?? []).map((r: any) => ({ id: r.id, title: r.title, ...(r.notes ? { notes: r.notes } : {}), subjectId: r.subject_id, dueDate: r.due_date, completed: r.completed, completedDate: r.completed_date, createdAt: r.created_at })),
    habits: (habits.data ?? []).map((r: any) => ({ id: r.id, name: r.name, ...(r.description ? { description: r.description } : {}), category: r.category, icon: r.icon, schedule: r.schedule, archived: r.archived, pausedAt: r.paused_at, createdAt: r.created_at })),
    completions: (completions.data ?? []).map((r: any) => ({ habitId: r.habit_id, date: r.date })),
  };
}

export function createStudyDataClient(client: typeof supabase = supabase) {
return {
  async saveSubject(userId: string, s: Subject) { const { error } = await client.from('subjects').upsert({ id:s.id,user_id:userId,name:s.name,color:s.color,created_at:s.createdAt },{ onConflict:'id' }); fail(error); },
  async deleteSubject(userId: string, id: string) { const { error } = await client.from('subjects').delete().eq('id',id).eq('user_id',userId); fail(error); },
  async saveTask(userId: string, t: Task) { const { error } = await client.from('tasks').upsert({ id:t.id,user_id:userId,title:t.title,notes:t.notes ?? null,subject_id:t.subjectId,due_date:t.dueDate,completed:t.completed,completed_date:t.completedDate,created_at:t.createdAt },{ onConflict:'id' }); fail(error); },
  async deleteTask(userId: string, id: string) { const { error } = await client.from('tasks').delete().eq('id',id).eq('user_id',userId); fail(error); },
  async saveHabit(userId: string, h: Habit) { const { error } = await client.from('habits').upsert({ id:h.id,user_id:userId,name:h.name,description:h.description ?? null,category:h.category,icon:h.icon,schedule:h.schedule,archived:h.archived,paused_at:h.pausedAt ?? null,created_at:h.createdAt },{ onConflict:'id' }); fail(error); },
  async deleteHabit(userId: string, id: string) { const completionResult = await client.from('habit_completions').delete().eq('habit_id',id).eq('user_id',userId); fail(completionResult.error); const { error } = await client.from('habits').delete().eq('id',id).eq('user_id',userId); fail(error); },
  async saveCompletion(userId: string, c: HabitCompletion) { const { error } = await client.from('habit_completions').upsert({ user_id:userId,habit_id:c.habitId,date:c.date },{ onConflict:'user_id,habit_id,date' }); fail(error); },
  async deleteCompletion(userId: string, c: HabitCompletion) { const { error } = await client.from('habit_completions').delete().eq('user_id',userId).eq('habit_id',c.habitId).eq('date',c.date); fail(error); },
  async clearAccountData(userId: string) {
    for (const table of ['tasks','habit_completions','habits','subjects'] as const) {
      const { error } = await client.from(table).delete().eq('user_id',userId); fail(error);
    }
  },
};
}
export const studyDataClient = createStudyDataClient();
