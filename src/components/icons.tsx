type IconProps = { size?: number; className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function SearchIcon({ size = 15, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.2 13.2 17 17" />
    </svg>
  );
}

export function StarIcon({ size = 14, className, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      {...base}
      fill={filled ? "currentColor" : "none"}
    >
      <path d="M10 2.9 12.2 7.6l5.2.7-3.8 3.6.9 5.1L10 14.6 5.5 17l.9-5.1-3.8-3.6 5.2-.7Z" />
    </svg>
  );
}

export function PencilIcon({ size = 14, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <path d="M13.4 3.9a1.7 1.7 0 0 1 2.4 2.4L7.3 14.8 3.6 16.4l1.6-3.7Z" />
    </svg>
  );
}

export function PlusIcon({ size = 14, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <path d="M10 4.2v11.6M4.2 10h11.6" />
    </svg>
  );
}

export function CloseIcon({ size = 13, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <path d="M5.2 5.2l9.6 9.6M14.8 5.2l-9.6 9.6" />
    </svg>
  );
}

export function ShelfIcon({ size = 15, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <path d="M3.5 4.2h4.2v11.6H3.5zM9.2 6.4h4.2v9.4H9.2z" />
      <path d="M15.4 3.6l1.9 12.2" />
    </svg>
  );
}

export function ClockIcon({ size = 15, className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} className={className} aria-hidden="true" {...base}>
      <circle cx="10" cy="10" r="6.6" />
      <path d="M10 6.4V10l2.6 1.6" />
    </svg>
  );
}

/** The little wordmark: four books leaning on a shelf. */
export function LibraryMark({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden="true">
      <rect x="3.2" y="8.6" width="4.8" height="12.6" rx="1.5" fill="#B85C38" />
      <rect x="9.2" y="5.8" width="5" height="15.4" rx="1.6" fill="#6C8467" />
      <rect x="15.4" y="10" width="4.4" height="11.2" rx="1.4" fill="#C99A3E" />
      <path d="M22.2 9.4 25.4 20.4" stroke="#6B85A3" strokeWidth="4.4" strokeLinecap="round" fill="none" />
      <path d="M2.4 22.6h23.2" stroke="#2A2521" strokeWidth="1.7" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}
