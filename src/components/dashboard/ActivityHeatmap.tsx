import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDisplayDate, getHeatmapGrid } from '../../utils/date.ts';

interface ActivityHeatmapProps {
  activityByDate: Record<string, number>;
  todayKey: string;
  weeksCount?: number;
  title?: string;
}

type HeatmapLevel = 0 | 1 | 2 | 3 | 4 | 5;

function getLevel(count: number): HeatmapLevel {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  if (count === 4) return 4;
  return 5;
}

const LEVEL_COLORS: Record<HeatmapLevel, string> = {
  0: '#222A27',
  1: '#2f3d37',
  2: '#3f4b45',
  3: '#667970',
  4: '#8ea89a',
  5: '#B6D7C5',
};

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''] as const;

export function ActivityHeatmap({
  activityByDate,
  todayKey,
  weeksCount = 26,
  title,
}: ActivityHeatmapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inspectedKey, setInspectedKey] = useState<string>(todayKey);

  const grid = useMemo(() => getHeatmapGrid(todayKey, weeksCount), [todayKey, weeksCount]);

  const totalInWindow = useMemo(() => {
    let total = 0;
    for (const week of grid.weeks) {
      for (const cell of week) {
        if (!cell.isFuture) {
          total += activityByDate[cell.dateKey] ?? 0;
        }
      }
    }
    return total;
  }, [grid, activityByDate]);

  useEffect(() => {
    setInspectedKey(todayKey);
  }, [todayKey]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeksCount]);

  const inspectedCount = activityByDate[inspectedKey] ?? 0;
  const inspectedLabel = formatDisplayDate(inspectedKey, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const monthByCol = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of grid.monthLabels) {
      map.set(item.colIndex, item.label);
    }
    return map;
  }, [grid.monthLabels]);

  const headingText = title ?? `Study activity, last ${weeksCount} weeks`;

  return (
    <section aria-labelledby="activity-heatmap-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="activity-heatmap-heading" className="qf-caption">
          {headingText}
        </h2>

        <div
          className="flex items-center gap-1.5 text-[12px] text-[var(--text-sage)]"
          aria-hidden="true"
        >
          <span>Less</span>
          {([0, 1, 2, 3, 4, 5] as const).map((level) => (
            <span
              key={level}
              className="h-3 w-3 rounded-[3px]"
              style={{ backgroundColor: LEVEL_COLORS[level] }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div ref={scrollRef} className="overflow-x-auto pb-1 [scrollbar-gutter:stable]">
        <div className="inline-block min-w-max">
          {/* Month labels row */}
          <div className="mb-1.5 flex items-center pl-8">
            <div className="flex gap-1">
              {grid.weeks.map((_, colIdx) => {
                const label = monthByCol.get(colIdx);
                return (
                  <div key={colIdx} className="relative h-4 w-[14px]">
                    {label ? (
                      <span className="absolute left-0 top-0 whitespace-nowrap text-[11px] font-normal text-[var(--text-sage)]">
                        {label}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Day labels + week columns */}
          <div className="flex items-start">
            <div
              className="mr-2 grid grid-rows-7 gap-1 text-[11px] leading-[14px] text-[var(--text-sage)]"
              aria-hidden="true"
            >
              {DAY_LABELS.map((dayLabel, idx) => (
                <span key={idx} className="h-[14px] w-6 text-right">
                  {dayLabel}
                </span>
              ))}
            </div>

            <div
              className="flex gap-1"
              role="grid"
              aria-label={`Study activity heatmap for last ${weeksCount} weeks`}
            >
              {grid.weeks.map((week, weekIdx) => (
                <div key={weekIdx} role="row" className="grid grid-rows-7 gap-1">
                  {week.map((cell) => {
                    if (cell.isFuture) {
                      return (
                        <span
                          key={cell.dateKey}
                          aria-hidden="true"
                          className="h-[14px] w-[14px]"
                        />
                      );
                    }

                    const count = activityByDate[cell.dateKey] ?? 0;
                    const level = getLevel(count);
                    const isSelected = inspectedKey === cell.dateKey;
                    const isToday = cell.dateKey === todayKey;
                    const formatted = formatDisplayDate(cell.dateKey);
                    const ariaText =
                      count === 0
                        ? `No tasks completed on ${formatted}`
                        : `${count} ${count === 1 ? 'task' : 'tasks'} completed on ${formatted}`;

                    return (
                      <button
                        key={cell.dateKey}
                        type="button"
                        role="gridcell"
                        aria-label={ariaText}
                        aria-pressed={isSelected}
                        onMouseEnter={() => setInspectedKey(cell.dateKey)}
                        onFocus={() => setInspectedKey(cell.dateKey)}
                        onClick={() => setInspectedKey(cell.dateKey)}
                        style={{ backgroundColor: LEVEL_COLORS[level] }}
                        className={`h-[14px] w-[14px] rounded-[3px] transition-opacity duration-150 hover:opacity-85 ${
                          isSelected
                            ? 'ring-1 ring-[var(--accent-mint)] ring-offset-1 ring-offset-[var(--bg-ground)]'
                            : isToday
                            ? 'ring-1 ring-[var(--text-sage)]'
                            : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Accessible cell inspector readout */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-[13px]">
        <p className="text-[var(--text-sage)]" aria-live="polite">
          <span className="font-medium text-[var(--text-primary)]">
            {inspectedCount === 0
              ? 'No tasks completed'
              : `${inspectedCount} ${inspectedCount === 1 ? 'task' : 'tasks'} completed`}
          </span>{' '}
          on {inspectedLabel}
        </p>

        <span className="text-[12px] text-[var(--text-sage)]">
          {totalInWindow === 0
            ? 'Complete a task to record study activity'
            : `${totalInWindow} ${totalInWindow === 1 ? 'task' : 'tasks'} in window`}
        </span>
      </div>
    </section>
  );
}
