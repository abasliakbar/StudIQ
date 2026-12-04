export interface ParsedDateKey {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export interface HeatmapCell {
  dateKey: string;
  isFuture: boolean;
}

export interface HeatmapMonthLabel {
  label: string;
  colIndex: number;
}

export interface HeatmapGridData {
  weeks: HeatmapCell[][];
  monthLabels: HeatmapMonthLabel[];
  startDateKey: string;
  endDateKey: string;
}

export interface CalendarDayCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
}

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function toDateKey(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string | null | undefined): ParsedDateKey | null {
  if (!key) return null;
  const match = DATE_KEY_RE.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function getTodayKey(now: Date = new Date()): string {
  return toDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/**
 * Constructs a local noon Date for display formatting and weekday queries
 * without midnight DST or UTC-shift issues.
 */
export function toLocalNoonDate(key: string): Date | null {
  const parsed = parseDateKey(key);
  if (!parsed) return null;
  return new Date(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0, 0);
}

export function addDays(key: string, deltaDays: number): string {
  const parsed = parseDateKey(key);
  if (!parsed) {
    throw new Error(`Invalid date key: ${key}`);
  }
  const shifted = new Date(parsed.year, parsed.month - 1, parsed.day + deltaDays, 12, 0, 0, 0);
  return toDateKey(shifted.getFullYear(), shifted.getMonth() + 1, shifted.getDate());
}

export function getDayOfWeek(key: string): number {
  const date = toLocalNoonDate(key);
  if (!date) throw new Error(`Invalid date key: ${key}`);
  return date.getDay(); // 0 = Sunday .. 6 = Saturday
}

export function formatDisplayDate(
  key: string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' },
): string {
  const date = toLocalNoonDate(key);
  if (!date) return key;
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

export function formatRelativeDue(
  key: string,
  todayKey: string,
): { label: string; isOverdue: boolean; isToday: boolean } {
  if (key === todayKey) {
    return { label: 'Today', isOverdue: false, isToday: true };
  }
  if (key === addDays(todayKey, 1)) {
    return { label: 'Tomorrow', isOverdue: false, isToday: false };
  }
  if (key === addDays(todayKey, -1)) {
    return { label: 'Yesterday', isOverdue: true, isToday: false };
  }
  const parsed = parseDateKey(key);
  const todayParsed = parseDateKey(todayKey);
  const sameYear = parsed && todayParsed && parsed.year === todayParsed.year;
  return {
    label: formatDisplayDate(
      key,
      sameYear
        ? { month: 'short', day: 'numeric' }
        : { month: 'short', day: 'numeric', year: 'numeric' },
    ),
    isOverdue: key < todayKey,
    isToday: false,
  };
}

/**
 * Builds a 53-week (Sunday-to-Saturday) GitHub-style matrix ending at `todayKey`.
 */
export function getHeatmapGrid(todayKey: string, totalWeeks = 53): HeatmapGridData {
  const todayDow = getDayOfWeek(todayKey); // 0..6
  const currentWeekSunday = addDays(todayKey, -todayDow);
  const startDateKey = addDays(currentWeekSunday, -(totalWeeks - 1) * 7);

  const weeks: HeatmapCell[][] = [];
  const monthLabels: HeatmapMonthLabel[] = [];
  let lastLabeledMonth = -1;

  for (let w = 0; w < totalWeeks; w++) {
    const weekStart = addDays(startDateKey, w * 7);
    const weekCells: HeatmapCell[] = [];

    for (let d = 0; d < 7; d++) {
      const dateKey = addDays(weekStart, d);
      weekCells.push({
        dateKey,
        isFuture: dateKey > todayKey,
      });
    }
    weeks.push(weekCells);

    // Label a column when it contains the 1st of a month (or on col 0 if >= 15 days left in month)
    const firstOfMonthCell = weekCells.find((cell) => {
      const parsed = parseDateKey(cell.dateKey);
      return parsed?.day === 1;
    });
    const referenceCell = firstOfMonthCell ?? (w === 0 ? weekCells[0] : null);
    if (referenceCell && !referenceCell.isFuture) {
      const parsed = parseDateKey(referenceCell.dateKey);
      if (parsed && parsed.month !== lastLabeledMonth) {
        // Avoid crowding col 0 label right next to col 1/2 month transition
        const isCrowdedStart = w === 0 && parsed.day > 18;
        if (!isCrowdedStart) {
          monthLabels.push({
            label: formatDisplayDate(referenceCell.dateKey, { month: 'short' }),
            colIndex: w,
          });
          lastLabeledMonth = parsed.month;
        }
      }
    }
  }

  return {
    weeks,
    monthLabels,
    startDateKey,
    endDateKey: todayKey,
  };
}

/**
 * Returns 42 calendar cells (6 rows x 7 columns, Sunday-Saturday) for the given month (1-12).
 */
export function getCalendarGrid(year: number, month: number): CalendarDayCell[] {
  const firstDayKey = toDateKey(year, month, 1);
  const leadingEmptyDays = getDayOfWeek(firstDayKey);
  const gridStartKey = addDays(firstDayKey, -leadingEmptyDays);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i++) {
    const dateKey = addDays(gridStartKey, i);
    const parsed = parseDateKey(dateKey)!;
    cells.push({
      dateKey,
      day: parsed.day,
      inCurrentMonth: parsed.year === year && parsed.month === month,
    });
  }
  return cells;
}

export function shiftYearMonth(
  year: number,
  month: number,
  deltaMonths: number,
): { year: number; month: number } {
  const date = new Date(year, month - 1 + deltaMonths, 1, 12, 0, 0, 0);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  };
}

/**
 * Counts consecutive active days ending today (or yesterday if today has 0 completions yet).
 */
export function calculateCurrentStreak(
  activityByDate: Record<string, number>,
  todayKey: string,
): number {
  let cursor = todayKey;
  if ((activityByDate[cursor] ?? 0) <= 0) {
    cursor = addDays(todayKey, -1);
    if ((activityByDate[cursor] ?? 0) <= 0) {
      return 0;
    }
  }

  let streak = 0;
  while ((activityByDate[cursor] ?? 0) > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
