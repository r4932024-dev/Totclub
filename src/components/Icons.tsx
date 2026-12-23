import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (props: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  width: 20,
  height: 20,
  ...props,
});

export const IconSearch = (p: P) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="6.4" />
    <path d="m16 16 4.2 4.2" />
  </svg>
);

export const IconBack = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5.5 8.2 12l6.8 6.5" />
  </svg>
);

export const IconClose = (p: P) => (
  <svg {...base(p)}>
    <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5.2v13.6M5.2 12h13.6" />
  </svg>
);

export const IconFeed = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7.4h16M4 12h11M4 16.6h7.5" />
    <circle cx="18.6" cy="16.6" r="1.6" />
  </svg>
);

export const IconChannels = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.4 3.6 7.2 20.4M16.8 3.6 14.6 20.4M3.8 8.6h16.4M3.2 15.4h16.4" />
  </svg>
);

export const IconProfile = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8.4" r="3.6" />
    <path d="M4.8 19.4c1.4-3.3 4-4.9 7.2-4.9s5.8 1.6 7.2 4.9" />
  </svg>
);

export const IconBell = (p: P) => (
  <svg {...base(p)}>
    <path d="M6.6 10.4a5.4 5.4 0 0 1 10.8 0c0 3.2.7 4.7 1.6 5.7H5c.9-1 1.6-2.5 1.6-5.7Z" />
    <path d="M10.2 19a2 2 0 0 0 3.6 0" />
  </svg>
);

export const IconChevronDown = (p: P) => (
  <svg {...base(p)}>
    <path d="m6.5 9.5 5.5 5.4 5.5-5.4" />
  </svg>
);

export const IconArrowUp = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 19.2V5.4M6.4 11l5.6-5.6L17.6 11" />
  </svg>
);

export const IconArrowDown = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4.8v13.8M6.4 13l5.6 5.6L17.6 13" />
  </svg>
);

export const IconReply = (p: P) => (
  <svg {...base(p)}>
    <path d="M9.2 7.4 4.6 11.6l4.6 4.2V13c4.8 0 7.6 1.2 9.4 3.6-.6-4.8-3.4-8-9.4-8.4Z" />
  </svg>
);

export const IconEdit = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.6 19.4h3.2L18.6 8.6a1.9 1.9 0 0 0-2.7-2.7L5.1 16.7Z" />
    <path d="m14.6 7.2 2.7 2.7" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.8 7.2h14.4M9.4 7.2V5.4h5.2v1.8M6.6 7.2l.9 12h9l.9-12" />
    <path d="M10.4 10.6v5.6M13.6 10.6v5.6" />
  </svg>
);

export const IconSend = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.4 12 20 5l-6.4 15-2.3-6.1Z" />
    <path d="m11.3 13.9 8.7-8.9" />
  </svg>
);

export const IconUsers = (p: P) => (
  <svg {...base(p)}>
    <circle cx="9.2" cy="9" r="3.1" />
    <path d="M3.6 18.6c1-2.7 3-4 5.6-4s4.6 1.3 5.6 4" />
    <path d="M16 6.4a3 3 0 0 1 0 5.6M17.6 14.9c1.5.6 2.5 1.7 3 3.2" />
  </svg>
);

export const IconSpark = (p: P) => (
  <svg {...base(p)}>
    <path d="M10.4 3.2 12 8.1l4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9L3.9 9.7 8.8 8.1Z" />
    <path d="m17.6 15.2.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8Z" />
  </svg>
);

export const IconShield = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.8 5.6 6v6c0 3.6 2.7 6.6 6.4 8 3.7-1.4 6.4-4.4 6.4-8V6Z" />
    <path d="m9.4 12 1.9 1.9 3.5-3.6" />
  </svg>
);

export const IconDots = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="5.6" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18.4" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 12.6 4.4 4.4L19 7" />
  </svg>
);

export const IconLogout = (p: P) => (
  <svg {...base(p)}>
    <path d="M14.6 5.2H6.4v13.6h8.2" />
    <path d="M12 12h8.4M17.4 8.8 20.6 12l-3.2 3.2" />
  </svg>
);

export const IconFlame = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.4c3 3.2 5.4 5.3 5.4 8.8a5.4 5.4 0 1 1-10.8 0c0-2 1-3.4 2.2-4.6.3 1.3 1 2.1 1.9 2.4.3-2.6.4-4.6 1.3-6.6Z" />
  </svg>
);

export const IconStar = (p: P) => (
  <svg {...base(p)}>
    <path d="m12 4.2 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.9l5.4-.8Z" />
  </svg>
);

export const IconLock = (p: P) => (
  <svg {...base(p)}>
    <rect x="5.2" y="10.4" width="13.6" height="9.2" rx="2.4" />
    <path d="M8.6 10.4V8.2a3.4 3.4 0 0 1 6.8 0v2.2" />
  </svg>
);

export const IconCompass = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8Z" />
  </svg>
);

export const IconSwap = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.4 8.6h13.2l-3-3M19.6 15.4H6.4l3 3" />
  </svg>
);
