const STROKE = {
  home: <><path d="M3.5 11.2 12 4l8.5 7.2" /><path d="M6 9.8V20h12V9.8" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  speaker: <><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a8 8 0 0 1 0 11" /></>,
  close: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  refresh: <><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20 4v4.6h-4.6" /></>,
};

/** One stroke grid (24, 2.4 round) for every icon. Decorative: the button around it carries the name. */
export function Icon({ name, size = 28 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' };
  if (name === 'star') {
    return (
      <svg {...common} fill="currentColor"><path d="m12 3.2 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z" /></svg>
    );
  }
  if (name === 'gear') {
    return (
      <svg {...common} fill="currentColor">
        <mask id="gear-hole"><rect width="24" height="24" fill="#fff" /><circle cx="12" cy="12" r="2.8" fill="#000" /></mask>
        <g mask="url(#gear-hole)">
          <circle cx="12" cy="12" r="6.6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <rect key={a} x="10.3" y="2.6" width="3.4" height="5" rx="1.1" transform={`rotate(${a} 12 12)`} />)}
        </g>
      </svg>
    );
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{STROKE[name]}</svg>
  );
}
