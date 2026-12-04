import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  calculateCurrentStreak,
  formatRelativeDue,
  getCalendarGrid,
  getHeatmapGrid,
  getTodayKey,
  parseDateKey,
  shiftYearMonth,
} from '../src/utils/date.ts';

test('parseDateKey validates calendar dates accurately', () => {
  assert.deepEqual(parseDateKey('2026-12-05'), { year: 2026, month: 12, day: 5 });
  assert.equal(parseDateKey('2026-02-29'), null); // 2026 is not a leap year
  assert.deepEqual(parseDateKey('2024-02-29'), { year: 2024, month: 2, day: 29 });
  assert.equal(parseDateKey('2026-13-01'), null);
  assert.equal(parseDateKey('not-a-date'), null);
});

test('getTodayKey and addDays preserve local calendar dates across month/year boundaries', () => {
  const localNoon = new Date(2026, 11, 5, 12, 0, 0);
  assert.equal(getTodayKey(localNoon), '2026-12-05');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
});

test('formatRelativeDue identifies Today, Tomorrow, Yesterday, and overdue dates', () => {
  const today = '2026-12-05';
  assert.deepEqual(formatRelativeDue('2026-12-05', today), {
    label: 'Today',
    isOverdue: false,
    isToday: true,
  });
  assert.deepEqual(formatRelativeDue('2026-12-06', today), {
    label: 'Tomorrow',
    isOverdue: false,
    isToday: false,
  });
  assert.deepEqual(formatRelativeDue('2026-12-04', today), {
    label: 'Yesterday',
    isOverdue: true,
    isToday: false,
  });
  assert.equal(formatRelativeDue('2026-11-20', today).isOverdue, true);
  assert.equal(formatRelativeDue('2026-12-10', today).isOverdue, false);
});

test('getHeatmapGrid produces 53 weeks ending on todayKey with future days flagged', () => {
  // 2026-12-05 is a Saturday (dow = 6), so no future cells in the final week
  const satGrid = getHeatmapGrid('2026-12-05');
  assert.equal(satGrid.weeks.length, 53);
  assert.equal(satGrid.weeks[52][6].dateKey, '2026-12-05');
  assert.equal(satGrid.weeks[52][6].isFuture, false);

  // 2026-12-02 is a Wednesday (dow = 3), so Thu/Fri/Sat in final week are future
  const wedGrid = getHeatmapGrid('2026-12-02');
  assert.equal(wedGrid.weeks[52][3].dateKey, '2026-12-02');
  assert.equal(wedGrid.weeks[52][3].isFuture, false);
  assert.equal(wedGrid.weeks[52][4].isFuture, true);
  assert.equal(wedGrid.weeks[52][6].isFuture, true);
});

test('getCalendarGrid returns 42 days and shiftYearMonth handles year wrap', () => {
  const grid = getCalendarGrid(2026, 12);
  assert.equal(grid.length, 42);
  assert.equal(grid.filter((c) => c.inCurrentMonth).length, 31);
  assert.deepEqual(shiftYearMonth(2026, 12, 1), { year: 2027, month: 1 });
  assert.deepEqual(shiftYearMonth(2026, 1, -1), { year: 2025, month: 12 });
});

test('calculateCurrentStreak counts consecutive days ending today or yesterday', () => {
  assert.equal(calculateCurrentStreak({}, '2026-12-05'), 0);
  assert.equal(
    calculateCurrentStreak(
      { '2026-12-03': 1, '2026-12-04': 2, '2026-12-05': 1 },
      '2026-12-05',
    ),
    3,
  );
  // Ongoing streak from yesterday when today has 0 completions yet
  assert.equal(
    calculateCurrentStreak({ '2026-12-03': 1, '2026-12-04': 2 }, '2026-12-05'),
    2,
  );
  // Broken streak
  assert.equal(
    calculateCurrentStreak({ '2026-12-02': 3, '2026-12-03': 1 }, '2026-12-05'),
    0,
  );
});
