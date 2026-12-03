/** Classical column mark: pediment, four fluted columns and a stepped base. */
export function ColumnLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="currentColor">
      {/* scroll capital / pediment */}
      <path d="M4 7.5c0-1.9 1.5-3.5 3.4-3.5h25.2c1.9 0 3.4 1.6 3.4 3.5 0 1.6-1.1 2.9-2.6 3.3H6.6C5.1 10.4 4 9.1 4 7.5Z" />
      <circle cx="7.6" cy="7.4" r="1.4" fill="var(--cream, #e9deb1)" />
      <circle cx="32.4" cy="7.4" r="1.4" fill="var(--cream, #e9deb1)" />
      <rect x="6" y="11.6" width="28" height="2.2" rx="0.6" />
      {/* columns */}
      {[8, 15, 22, 29].map((x) => (
        <g key={x}>
          <rect x={x} y="14.6" width="3" height="17.4" rx="0.5" />
          <rect x={x + 3.3} y="14.6" width="0.9" height="17.4" opacity="0.55" />
        </g>
      ))}
      {/* base steps */}
      <rect x="5.5" y="32.6" width="29" height="2.2" rx="0.6" />
      <rect x="3.5" y="35.4" width="33" height="2.4" rx="0.6" />
    </svg>
  );
}
