import test from 'node:test';
import assert from 'node:assert/strict';
import type { Habit } from '../src/types/study.ts';
import { dashboardHabitOverview, getMonthActivity, habitStats, isHabitScheduled, toggleCompletion } from '../src/utils/habits.ts';
import { addDays, getDayOfWeek } from '../src/utils/date.ts';

function make(schedule:Habit['schedule']={kind:'daily'}):Habit { return {id:'h1',name:'Read 20 pages',category:'Study',icon:'✦',schedule,archived:false,createdAt:'2026-01-01T00:00:00Z'}; }

test('weekday schedule supports a single weekday and pauses scheduled days',()=>{
 const one=make({kind:'weekly',weekdays:[getDayOfWeek('2026-03-02')]});
 assert.equal(isHabitScheduled(one,'2026-03-02'),true); assert.equal(isHabitScheduled(one,'2026-03-03'),false);
 const paused={...one,pausedAt:'2026-03-03'}; assert.equal(isHabitScheduled(paused,'2026-03-02'),true); assert.equal(isHabitScheduled(paused,'2026-03-09'),false);
 assert.equal(isHabitScheduled({...one,archived:true},'2026-03-02'),false);
});

test('completion is idempotent by day through toggle and undo',()=>{
 const once=toggleCompletion([], 'h1','2026-02-28'); const duplicate=toggleCompletion(once,'h1','2026-02-28');
 assert.equal(duplicate.length,0); const completed=toggleCompletion(duplicate,'h1','2026-02-28'); assert.equal(completed.length,1);
});

test('current and longest streak skip unscheduled and paused days',()=>{
 const weekday=getDayOfWeek('2026-03-02'); const h=make({kind:'weekly',weekdays:[weekday]});
 const s=habitStats(h,['2026-02-23','2026-03-02'], '2026-03-02'); assert.equal(s.current,2); assert.equal(s.longest,2);
 const daily=make(); const paused=habitStats({...daily,pausedAt:'2026-03-03'},['2026-03-01','2026-03-02'], '2026-03-06');
 assert.equal(paused.current,2); assert.equal(paused.longest,2);
});

test('monthly activity handles leap day and year boundary; navigation uses date math',()=>{
 assert.deepEqual(getMonthActivity([{habitId:'a',date:'2024-02-29'},{habitId:'a',date:'2024-02-29'}],2024,2).at(-1),{date:'2024-02-29',count:2});
 assert.equal(addDays('2026-12-31',1),'2027-01-01'); assert.equal(addDays('2027-01-01',-1),'2026-12-31');
});

test('dashboard overview handles completion, empty schedules, and archived habits',()=>{
 const overview=dashboardHabitOverview([make(),{...make(),id:'h2',archived:true}], [{habitId:'h1',date:'2026-03-02'}], '2026-03-02');
 assert.equal(overview.scheduled.length,1); assert.equal(overview.completed.length,1); assert.equal(overview.percent,100);
 const empty=dashboardHabitOverview([],[],'2026-03-02'); assert.equal(empty.percent,0); assert.equal(empty.scheduled.length,0);
});

