/* Ugaao — inline icons. PLAN.md §8.8: 24×24, 1.5 stroke, round caps, currentColor. */

type IconProps = {
  size?: number;
  className?: string;
};

function base(size: number, className?: string) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    className,
  };
}

export function Play({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M8 5.5 18.5 12 8 18.5Z" />
    </svg>
  );
}

export function Pause({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M9.5 5v14M14.5 5v14" />
    </svg>
  );
}

export function Stop({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
    </svg>
  );
}

export function Sound({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4Z" />
      <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
      <path d="M18 7a7.5 7.5 0 0 1 0 10" />
    </svg>
  );
}

export function SoundOff({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4Z" />
      <path d="m16 10 4 4M20 10l-4 4" />
    </svg>
  );
}

export function Sun({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function Moon({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2Z" />
    </svg>
  );
}

export function Book({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M5 4.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H5Z" />
      <path d="M19 4.5h-2a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H19Z" />
    </svg>
  );
}

export function Leaf({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M5 19c0-7 4.5-11 14-11 0 8-4 12-9.5 12A4.5 4.5 0 0 1 5 19Z" />
      <path d="M9 19c1.5-4 4-6.5 7.5-8" />
    </svg>
  );
}

export function Download({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 4v10.5M8 11l4 4 4-4" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function Upload({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 15.5V5M8 8.5l4-4 4 4" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function Settings({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z" />
    </svg>
  );
}

export function ChevronDown({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  );
}

export function Check({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function Spinner({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  );
}

export function Sprout({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M12 21v-8" />
      <path d="M12 13C12 9 9.5 6.5 5.5 6.5c0 4 2.5 6.5 6.5 6.5Z" />
      <path d="M12 13c0-3.3 2.2-5.5 5.5-5.5 0 3.3-2.2 5.5-5.5 5.5Z" />
    </svg>
  );
}
