const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const HeadSize = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    <path d="M14 38v-6c-4-3-6-7-6-12C8 11 15 5 24 5s16 6 16 14c0 3 1 5 3 8l-3 1v5c0 2-2 3-4 3h-4v2" />
    <path d="M9 17c5-3 25-3 30 0" strokeDasharray="2 2.4" />
  </svg>
);

export const Relief3D = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    <ellipse cx="24" cy="34" rx="17" ry="5" />
    <path d="M7 34v-4c0-3 8-5 17-5s17 2 17 5v4" />
    <text x="24" y="21" textAnchor="middle" fontSize="15" fontWeight="800" fill="currentColor" stroke="none" fontFamily="Cinzel, serif">3D</text>
  </svg>
);

export const Fabric = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    {[12, 20, 28, 36].map((v) => <path key={`h${v}`} d={`M6 ${v}h36`} />)}
    {[12, 20, 28, 36].map((v) => <path key={`v${v}`} d={`M${v} 6v36`} />)}
  </svg>
);

export const Visor = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    <path d="M8 28c0-10 7-16 16-16s14 5 15 13" />
    <path d="M8 28c8-2 20-2 31-3 4 0 6 3 3 5-6 3-18 4-34 1" />
    <circle cx="24" cy="11" r="1.5" />
  </svg>
);

export const Unisex = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    <circle cx="15" cy="9" r="4" /><circle cx="33" cy="9" r="4" />
    <path d="M11 42V27H9V18c0-2 2-4 4-4h4c2 0 4 2 4 4v9h-2v15" />
    <path d="M29 42v-9h-5l4-15c1-2 2-3 4-3h2c2 0 3 1 4 3l4 15h-5v9" />
  </svg>
);

export const Horseshoe = (p) => (
  <svg viewBox="0 0 48 48" {...base} {...p}>
    <path d="M14 42H9L8 24C8 13 15 6 24 6s16 7 16 18l-1 18h-5l1-17c0-7-5-12-11-12s-11 5-11 12z" />
    {[[11, 34], [10.5, 26], [13, 18], [37, 34], [37.5, 26], [35, 18]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".8" fill="currentColor" />)}
  </svg>
);
