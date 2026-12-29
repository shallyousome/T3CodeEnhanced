export function WorkingRing({ className }: { className?: string | undefined }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="#1468d4"
      strokeWidth="2.8"
      className={className}
      data-working-ring=""
    >
      <circle cx="10" cy="10" r="8" strokeOpacity="0.22" />
      <path d="M10 2a8 8 0 0 1 6.93 12" strokeLinecap="round" />
    </svg>
  );
}
