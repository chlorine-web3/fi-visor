/**
 * Fivisor's one illustration: a temple drawn as a one-ink engraving, like the vignette on a share
 * certificate. Every tone is made of lines (hatching and cross-hatching) in a single blue ink on
 * the paper colour, lit from the right. Plain SVG with literal colours, so the same drawing renders
 * inside next/og share images, where CSS variables are not available.
 *
 * The drawing takes an `id` prefix for its <defs>: Next keeps recently visited pages hidden in the
 * DOM, and a url(#…) reference that resolves into a hidden copy would not paint.
 */

export const ART = {
  ink: "#2338a8",
  paper: "#f6f2e9",
  text: "#191c35",
} as const;

const INK = ART.ink;
const PAPER = ART.paper;

/** Hatching screens: every shade in the drawing is one of these line patterns. */
function Hatches({ id }: { id: string }) {
  const line = (d: string, w = 0.75) => <path d={d} stroke={INK} strokeWidth={w} fill="none" />;
  return (
    <defs>
      <pattern id={`${id}-h`} width="6" height="3.2" patternUnits="userSpaceOnUse">
        {line("M0 1.6H6", 0.7)}
      </pattern>
      <pattern id={`${id}-hd`} width="6" height="2.2" patternUnits="userSpaceOnUse">
        {line("M0 1.1H6", 0.85)}
      </pattern>
      <pattern id={`${id}-v`} width="2.6" height="6" patternUnits="userSpaceOnUse">
        {line("M1.3 0V6", 0.8)}
      </pattern>
      <pattern id={`${id}-d`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        {line("M0 2H4", 0.75)}
      </pattern>
      <pattern id={`${id}-x`} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        {line("M0 1.6H3.2M1.6 0V3.2", 0.85)}
      </pattern>
    </defs>
  );
}

/** A cloud engraved as stacked horizontal strokes whose length follows an ellipse. */
function Cloud({ cx, cy, w, h }: { cx: number; cy: number; w: number; h: number }) {
  const rows = Math.floor(h / 4);
  return (
    <g stroke={INK} strokeWidth={0.8} strokeLinecap="round" opacity={0.5}>
      {Array.from({ length: rows }, (_, i) => {
        const y = cy - h / 2 + 2 + i * 4;
        const k = (y - cy) / (h / 2);
        const half = (w / 2) * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.18 * Math.sin(i * 1.7));
        return half > 6 ? <line key={i} x1={cx - half} x2={cx + half * 0.9} y1={y} y2={y} /> : null;
      })}
    </g>
  );
}

const COLS = [102, 173.2, 244.4, 315.6, 386.8, 458];

function Column({ cx, id }: { cx: number; id: string }) {
  const top = 318;
  const bottom = 536;
  const shaft = `M${cx - 22},${bottom} L${cx - 18.5},${top} L${cx + 18.5},${top} L${cx + 22},${bottom} Z`;
  const shade = `M${cx - 22},${bottom} L${cx - 18.5},${top} L${cx - 6},${top} L${cx - 7.5},${bottom} Z`;
  return (
    <g>
      <path d={shaft} fill={PAPER} />
      {/* shadow side (light comes from the right) */}
      <path d={shade} fill={`url(#${id}-v)`} />
      {/* flutes */}
      {[-11, -4, 3, 10].map((o) => (
        <path key={o} d={`M${cx + o * 1.12},${bottom - 2} L${cx + o},${top + 2}`} stroke={INK} strokeWidth={0.7} opacity={0.75} />
      ))}
      {/* shadow cast by the entablature */}
      <path d={`M${cx - 18.5},${top} L${cx + 18.5},${top} L${cx + 19},${top + 18} L${cx - 19},${top + 18} Z`} fill={`url(#${id}-hd)`} />
      <path d={shaft} fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      {/* capital: echinus and abacus */}
      <path
        d={`M${cx - 20},${top} Q${cx - 25},${top - 4} ${cx - 25},${top - 11} L${cx + 25},${top - 11} Q${cx + 25},${top - 4} ${cx + 20},${top} Z`}
        fill={`url(#${id}-h)`}
        stroke={INK}
        strokeWidth={1.3}
      />
      <rect x={cx - 29} y={top - 20} width={58} height={9} fill={PAPER} stroke={INK} strokeWidth={1.3} />
      {/* base */}
      <rect x={cx - 28} y={536} width={56} height={12} fill={PAPER} stroke={INK} strokeWidth={1.3} />
      <rect x={cx - 28} y={542} width={56} height={6} fill={`url(#${id}-h)`} />
    </g>
  );
}

export function TempleArt({
  id,
  className = "",
  title,
  width,
  height,
}: {
  id: string;
  className?: string;
  title?: string;
  /** Fixed pixel size, for renderers that ignore CSS (next/og). */
  width?: number;
  height?: number;
}) {
  const triglyphs = Array.from({ length: 11 }, (_, i) => 102 + i * 35.6);
  return (
    <svg viewBox="0 0 560 612" width={width} height={height} className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <Hatches id={id} />

      {/* sky */}
      <Cloud cx={430} cy={70} w={230} h={46} />
      <Cloud cx={110} cy={104} w={150} h={30} />
      <Cloud cx={500} cy={150} w={120} h={22} />

      {/* hills behind the temple */}
      <path d="M0,476 C70,456 130,452 196,466 C262,480 330,448 400,446 C460,444 510,458 560,450 V612 H0 Z" fill={`url(#${id}-h)`} opacity={0.55} />
      <path d="M0,476 C70,456 130,452 196,466 C262,480 330,448 400,446 C460,444 510,458 560,450" fill="none" stroke={INK} strokeWidth={1} />

      {/* pediment */}
      <path d="M48,226 L280,132 L512,226 Z" fill={PAPER} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M82,217 L280,150 L478,217 Z" fill={`url(#${id}-d)`} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      {/* tympanum emblem: the Fivisor column */}
      <circle cx={280} cy={194} r={16} fill={PAPER} stroke={INK} strokeWidth={1.4} />
      <path d="M273,203 V187 M280,203 V187 M287,203 V187 M270,186 H290 M269,204 H291" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
      {/* acroteria */}
      <path d="M272,134 Q280,114 288,134 Z" fill={PAPER} stroke={INK} strokeWidth={1.2} />
      <path d="M46,226 Q38,206 58,212 Z M514,226 Q522,206 502,212 Z" fill={PAPER} stroke={INK} strokeWidth={1.2} />

      {/* cornice */}
      <rect x={52} y={226} width={456} height={13} fill={PAPER} stroke={INK} strokeWidth={1.6} />
      <rect x={58} y={239} width={444} height={4} fill={`url(#${id}-x)`} />

      {/* frieze: triglyphs and metopes */}
      <rect x={66} y={243} width={428} height={32} fill={PAPER} stroke={INK} strokeWidth={1.4} />
      {triglyphs.map((x) => (
        <g key={x}>
          <rect x={x - 9} y={245} width={18} height={28} fill={`url(#${id}-h)`} stroke={INK} strokeWidth={1} />
          <path d={`M${x - 3},247 V271 M${x + 3},247 V271`} stroke={INK} strokeWidth={1.4} />
        </g>
      ))}

      {/* architrave */}
      <rect x={70} y={275} width={420} height={23} fill={PAPER} stroke={INK} strokeWidth={1.4} />
      <rect x={70} y={289} width={420} height={9} fill={`url(#${id}-h)`} />

      {/* the cella wall between the columns, in deep shadow */}
      <rect x={82} y={298} width={396} height={238} fill={PAPER} />
      <rect x={82} y={298} width={396} height={238} fill={`url(#${id}-x)`} />

      {COLS.map((cx) => (
        <Column key={cx} cx={cx} id={id} />
      ))}

      {/* stylobate steps */}
      {[
        [58, 548, 444, 16],
        [42, 564, 476, 18],
        [26, 582, 508, 22],
      ].map(([x, y, w, h]) => (
        <g key={y}>
          <rect x={x} y={y} width={w} height={h} fill={PAPER} stroke={INK} strokeWidth={1.4} />
          <rect x={x} y={y + h / 2} width={w} height={h / 2} fill={`url(#${id}-h)`} />
        </g>
      ))}
      <line x1={0} x2={560} y1={604.7} y2={604.7} stroke={INK} strokeWidth={1.2} />
      <rect x={0} y={605} width={560} height={7} fill={`url(#${id}-hd)`} />
    </svg>
  );
}
