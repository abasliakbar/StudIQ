import type { Habit } from '../types/study.ts';
import { addDays, getDayOfWeek, daysInMonth, toDateKey } from './date.ts';
export const isHabitScheduled = (habit: Habit, date: string) => !habit.archived && (!habit.pausedAt || date < habit.pausedAt) && (habit.schedule.kind === 'daily' || habit.schedule.weekdays.includes(getDayOfWeek(date)));
export function toggleCompletion(completions: {habitId:string;date:string}[], habitId:string, date:string) {
  const exists = completions.some(c=>c.habitId===habitId&&c.date===date);
  return exists ? completions.filter(c=>!(c.habitId===habitId&&c.date===date)) : [...completions,{habitId,date}];
}
export function getMonthActivity(completions:{habitId:string;date:string}[], year:number, month:number) {
  const days=daysInMonth(year,month), counts:Record<string,number>={};
  for(const c of completions) if(c.date.startsWith(`${String(year).padStart(4,'0')}-${String(month).padStart(2,'0')}-`)) counts[c.date]=(counts[c.date]??0)+1;
  return Array.from({length:days},(_,i)=>({date:toDateKey(year,month,i+1),count:counts[toDateKey(year,month,i+1)]??0}));
}
export function dashboardHabitOverview(habits:Habit[],completions:{habitId:string;date:string}[],date:string) {
  const scheduled=habits.filter(h=>isHabitScheduled(h,date));
  const completed=scheduled.filter(h=>completions.some(c=>c.habitId===h.id&&c.date===date));
  return {scheduled,completed,percent:scheduled.length?Math.round(completed.length/scheduled.length*100):0};
}
export function habitStats(habit: Habit, completions: string[], today: string) {
  const done = new Set(completions);
  const ordered = [...done].filter(d=>d<=today).sort();
  let longest = 0, run = 0, previous = '';
  for (const day of ordered) {
    if (day > today || !isHabitScheduled(habit, day)) continue;
    let cursor = previous ? addDays(previous, 1) : day;
    while (cursor < day) { if (isHabitScheduled(habit, cursor)) break; cursor = addDays(cursor, 1); }
    run = previous && cursor === day ? run + 1 : 1; longest = Math.max(longest, run); previous = day;
  }
  let current = 0, cursor = today;
  if (!done.has(today) && isHabitScheduled(habit, today)) cursor = addDays(cursor, -1);
  for (let i=0;i<5000;i++,cursor=addDays(cursor,-1)) { if (!isHabitScheduled(habit,cursor)) continue; if (!done.has(cursor)) break; current++; }
  const expected = ordered.filter(d => d <= today && isHabitScheduled(habit,d)).length;
  const total = ordered.filter(d => isHabitScheduled(habit,d)).length;
  return { current, longest, total, percent: expected ? Math.round(total / expected * 100) : 0 };
}
