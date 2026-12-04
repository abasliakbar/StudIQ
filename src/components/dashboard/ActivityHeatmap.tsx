import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDisplayDate, getHeatmapGrid } from '../../utils/date.ts';

interface ActivityHeatmapProps {
  activityByDate: Record<string, number>;
  todayKey: string;
}

function getLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#161b22] border-[#262a33] hover:border-[#4b5563]',
  1: 'bg-[#0e4429] border-[#166534] hover:border-emerald-400',
  2: 'bg-[#006d32] border-[#15803d] hover:border-emerald-300',
  3: 'bg-[#26a641] border-[#22c55e] hover:border-emerald-200',
  4: 'bg-[#39d353] border-[#4ade80] hover:border-white',
};

const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function ActivityHeatmap({ activityByDate, todayKey }: ActivityHeatmapProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inspectedKey, setInspectedKey] = useState<string>(todayKey);

  const grid = useMemo(() => getHeatmapGrid(todayKey, 53), [todayKey]);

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

  // Scroll horizontally to the latest week on mobile/narrow viewports
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, []);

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

  return (
    <section
      aria-labelledby="activity-heatmap-heading"
      className="rounded-xl border border-[#262a33] bg-[#121418] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="activity-heatmap-heading" className="text-sm font-semibold text-[#f3f4f6]">
            Study Activity
          </h2>
          <p className="mt-0.5 text-xs text-[#9ca3af] tabular-nums">
            {totalInWindow === 0
              ? 'No completed tasks recorded in the last 12 months'
              : `${totalInWindow} ${
                  totalInWindow === 1 ? 'task' : 'tasks'
                } completed in the last 12 months`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#9ca3af]" aria-hidden="true">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              className={`h-3 w-3 rounded-[3px] border ${LEVEL_CLASSES[level]}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="mt-4 overflow-x-auto pb-1 [scrollbar-gutter:stable]"
      >
        <div className="inline-block min-w-max">
          {/* Month labels row */}
          <div className="mb-1.5 flex items-center pl-8">
            <div className="flex gap-[3px]">
              {grid.weeks.map((_, colIdx) => {
                const label = monthByCol.get(colIdx);
                return (
                  <div key={colIdx} className="relative h-4 w-[13px]">
                    {label ? (
                      <span className="absolute left-0 top-0 whitespace-nowrap text-[10px] font-medium text-[#9ca3af]">
                        {label}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Day labels + 53-week columns */}
          <div className="flex items-start">
            <div
              className="mr-2 grid grid-rows-7 gap-[3px] text-[10px] leading-[13px] text-[#9ca3af]"
              aria-hidden="true"
            >
              {DAY_LABELS.map((dayLabel, idx) => (
                <span key={idx} className="h-[13px] w-6 text-right">
                  {dayLabel}
                </span>
              ))}
            </div>

            <div className="flex gap-[3px]" role="grid" aria-label="12-month study activity heatmap">
              {grid.weeks.map((week, weekIdx) => (
                <div key={weekIdx} role="row" className="grid grid-rows-7 gap-[3px]">
                  {week.map((cell) => {
                    if (cell.isFuture) {
                      return (
                        <span
                          key={cell.dateKey}
                          aria-hidden="true"
                          className="h-[13px] w-[13px]"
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
                        className={`h-[13px] w-[13px] rounded-[3px] border transition-colors ${
                          LEVEL_CLASSES[level]
                        } ${
                          isSelected
                            ? 'ring-1 ring-indigo-400 ring-offset-1 ring-offset-[#121418]'
                            : isToday
                              ? 'ring-1 ring-[#6b7280]'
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
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#20242d] pt-3 text-xs">
        <p className="text-[#d1d5db]" aria-live="polite">
          <span className="font-medium text-[#f3f4f6]">
            {inspectedCount === 0
              ? 'No tasks completed'
              : `${inspectedCount} ${inspectedCount === 1 ? 'task' : 'tasks'} completed`}
          </span>{' '}
          <span className="text-[#9ca3af]">on {inspectedLabel}</span>
        </p>

        {totalInWindow === 0 ? (
          <span className="text-[11px] text-[#9ca3af]">
            Complete a task to record real study activity
          </span>
        ) : null}
      </div>
    </section>
  );
}
