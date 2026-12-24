// Inline stroke icons: a few hundred bytes, no icon font, no network.
// Each sits next to a word, so the icon helps and never carries meaning alone.

const Svg = ({ size = 24, color = 'currentColor', width = 1.7, children }: { size?: number; color?: string; width?: number; children: preact.ComponentChildren }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} stroke-width={width} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    {children}
  </svg>
);

type P = { size?: number; color?: string };

export const MilkIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 2.5h6V5H9z" />
    <path d="M10 5v1.5l-3 3V20a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20V9.5l-3-3V5" />
    <path d="M7 11H5.5v3H7M17 11h1.5v3H17" />
    <path d="M7 17h10" />
    <path d="M12 10.8c-1.1 1.4-1.7 2.3-1.7 3a1.7 1.7 0 0 0 3.4 0c0-.7-.6-1.6-1.7-3z" fill={p.color ?? 'currentColor'} />
  </Svg>
);

export const FeedIcon = (p: P) => (
  <Svg {...p}>
    <path d="M9 2.8c1.2 1 4.8 1 6 0" />
    <path d="M9.6 5.2h4.8" />
    <path d="M9.6 5.2C6.6 7.6 5 11.6 5 16a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5c0-4.4-1.6-8.4-4.6-10.8" />
    <path d="M12 18.5v-7M12 13.6c-1.3-.2-2.2-1.1-2.3-2.3 1.3.1 2.2 1 2.3 2.3zM12 13.6c1.3-.2 2.2-1.1 2.3-2.3-1.3.1-2.2 1-2.3 2.3zM12 16.4c-1.3-.2-2.2-1.1-2.3-2.3 1.3.1 2.2 1 2.3 2.3zM12 16.4c1.3-.2 2.2-1.1 2.3-2.3-1.3.1-2.2 1-2.3 2.3z" />
  </Svg>
);

export const AnimalIcon = (p: P) => (
  <Svg {...p}>
    <path d="M7.5 5.5C5.8 5.2 4.6 4 4.4 2.4M16.5 5.5c1.7-.3 2.9-1.5 3.1-3.1" />
    <path d="M7 8 3.2 7.6c.2 1.9 1.7 3.1 3.8 3M17 8l3.8-.4c-.2 1.9-1.7 3.1-3.8 3" />
    <path d="M7 13.8V7.2a1.7 1.7 0 0 1 1.7-1.7h6.6A1.7 1.7 0 0 1 17 7.2v6.6" />
    <ellipse cx="12" cy="17" rx="5.2" ry="3.8" />
    <path d="M9.6 9.6h.01M14.4 9.6h.01M10.2 17h.01M13.8 17h.01" stroke-width="2.4" />
  </Svg>
);

export const ExpenseIcon = (p: P) => (
  <Svg {...p}>
    <rect x="2.5" y="8" width="19" height="11" rx="2" />
    <circle cx="12" cy="13.5" r="2.6" />
    <path d="M6 11v5M18 11v5" />
    <path d="M12 6V2.2M10 4l2-1.8L14 4" />
  </Svg>
);

export const TodayIcon = (p: P) => (
  <Svg {...p} width={2}>
    <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
    <path d="M8 13h3v3H8z" fill={p.color ?? 'currentColor'} />
  </Svg>
);

export const RecordsIcon = (p: P) => (
  <Svg {...p} width={2}>
    <path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z" />
    <path d="M6 3v18M4 7h4M4 12h4M4 17h4M10 8h6M10 12h6M10 16h4" />
  </Svg>
);

export const ReportIcon = (p: P) => (
  <Svg {...p} width={2}>
    <path d="M4 20h16M7 20v-5M12 20v-8M17 20V9" />
    <path d="M5 11l5-4 4 2 5-5M16 4h3v3" />
  </Svg>
);

export const MoreIcon = (p: P) => (
  <Svg {...p} width={3}>
    <path d="M5 12h.01M12 12h.01M19 12h.01" />
  </Svg>
);

export const CheckIcon = (p: P) => (
  <Svg {...p} width={2.4}>
    <path d="M5 12l5 5 9-10" />
  </Svg>
);

export const UndoIcon = (p: P) => (
  <Svg {...p} width={2.4}>
    <path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
  </Svg>
);
