interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number;
  label?: string;
}

export function ProgressRing({ value, size = 44, label }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 18;
  const circumference = 2 * Math.PI * radius; // ~113.097
  const dash = (clamped / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      aria-label={label ?? `${Math.round(clamped)}% complete`}
      role="img"
      className="shrink-0"
    >
      <circle
        cx="22"
        cy="22"
        r={radius}
        fill="none"
        stroke="#303A35"
        strokeWidth="3"
      />
      {clamped > 0 ? (
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#B6D7C5"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${dash.toFixed(1)} ${circumference.toFixed(1)}`}
          transform="rotate(-90 22 22)"
          className="transition-[stroke-dasharray] duration-150 ease-out"
        />
      ) : null}
    </svg>
  );
}
