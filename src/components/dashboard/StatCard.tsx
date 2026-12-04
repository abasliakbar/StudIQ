import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  accentClass?: string;
}

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  accentClass = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#262a33] bg-[#121418] p-4 transition-colors hover:border-[#303642]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#9ca3af]">{label}</span>
        <span
          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${accentClass}`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums text-[#f3f4f6]">
        {value}
      </div>
      <p className="mt-1 truncate text-[11px] text-[#9ca3af]">{helper}</p>
    </div>
  );
}
