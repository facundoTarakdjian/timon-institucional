export function TimonMark({ size = 32, color = "#4F84C2" }: { size?: number; color?: string }) {
  const pts: [number, number][] = [[48, 10], [48, 86], [10, 48], [86, 48], [74.87, 21.13], [21.13, 74.87], [74.87, 74.87], [21.13, 21.13]];
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="22" stroke={color} strokeWidth="3" />
      <circle cx="48" cy="48" r="5" fill={color} />
      <line x1="48" y1="10" x2="48" y2="86" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="10" y1="48" x2="86" y2="48" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="74.87" y1="21.13" x2="21.13" y2="74.87" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <line x1="74.87" y1="74.87" x2="21.13" y2="21.13" stroke={color} strokeWidth="3" strokeLinecap="round" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill={color} />)}
    </svg>
  );
}
