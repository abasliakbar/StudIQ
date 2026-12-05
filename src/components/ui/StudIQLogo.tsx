interface StudIQLogoProps {
  size?: number;
  showWordmark?: boolean;
  wordmarkClassName?: string;
}

export function StudIQLogo({
  size = 22,
  showWordmark = true,
  wordmarkClassName = 'text-[16px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]',
}: StudIQLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-label={showWordmark ? undefined : 'StudIQ'}
        aria-hidden={showWordmark ? true : undefined}
        role={showWordmark ? undefined : 'img'}
      >
        <path
          d="M20.5 12a8.5 8.5 0 1 1-3-6.5"
          stroke="#B6D7C5"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="2.2" fill="#B6D7C5" />
      </svg>
      {showWordmark ? <span className={wordmarkClassName}>StudIQ</span> : null}
    </span>
  );
}
