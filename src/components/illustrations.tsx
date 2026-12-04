/**
 * Engraving-style illustrations for Fivisor: royal-blue architecture lit with gold halftone,
 * after the print artwork in the original mockup. Plain SVG with literal colours, so the same
 * drawings render inside next/og share images, where CSS variables are not available.
 *
 * Every drawing with <defs> takes an `id` prefix: Next keeps recently visited pages hidden in
 * the DOM, and a url(#…) reference that resolves into a hidden copy would not paint.
 */

import type { CSSProperties, ReactNode } from "react";

export const ART = {
  ink: "#1a2160",
  blue: "#2c47ca",
  blueDeep: "#22389f",
  blueSoft: "#5a70c8",
  gold: "#fce79a",
  goldDeep: "#e9c75c",
  cream: "#fffbef",
  parchment: "#f7f1dc",
} as const;

/** Shared <defs>: gold and ink dot screens, and a left-to-right fade used to "light" surfaces. */
function Screens({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-gold`} width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="2.5" r="1.35" fill={ART.gold} />
      </pattern>
      <pattern id={`${id}-goldFine`} width="3.6" height="3.6" patternUnits="userSpaceOnUse">
        <circle cx="1.8" cy="1.8" r="0.9" fill={ART.gold} />
      </pattern>
      <pattern id={`${id}-amber`} width="5" height="5" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="2.5" r="1.3" fill={ART.goldDeep} />
      </pattern>
      <pattern id={`${id}-ink`} width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.05" fill={ART.ink} />
      </pattern>
      <linearGradient id={`${id}-fadeR`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-fadeDown`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={`${id}-litL`} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${id}-fadeR)`} />
      </mask>
      <mask id={`${id}-litTop`} maskContentUnits="objectBoundingBox">
        <rect width="1" height="1" fill={`url(#${id}-fadeDown)`} />
      </mask>
    </defs>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Hero temple                                                                                 */
/* ------------------------------------------------------------------------------------------ */

const COLS = [102, 173.2, 244.4, 315.6, 386.8, 458];

function Column({ cx, id }: { cx: number; id: string }) {
  const top = 318;
  const bottom = 536;
  const shaft = `M${cx - 22},${bottom} L${cx - 18.5},${top} L${cx + 18.5},${top} L${cx + 22},${bottom} Z`;
  return (
    <g>
      {/* base */}
      <rect x={cx - 28} y={536} width={56} height={12} rx={1.5} fill={ART.blue} stroke={ART.ink} strokeWidth={1.4} />
      <rect x={cx - 28} y={536} width={56} height={4} fill={`url(#${id}-goldFine)`} opacity={0.9} />
      {/* shaft, lit from the left */}
      <path d={shaft} fill={ART.blue} />
      <path d={shaft} fill={`url(#${id}-gold)`} mask={`url(#${id}-litL)`} />
      {/* flutes */}
      {[-13, -6.5, 0, 6.5, 13].map((o) => (
        <path key={o} d={`M${cx + o * 1.12},${bottom - 2} L${cx + o},${top + 2}`} stroke={ART.ink} strokeWidth={o > 0 ? 1.5 : 0.9} opacity={o > 0 ? 0.75 : 0.45} />
      ))}
      {/* shadow cast by the entablature */}
      <path d={`M${cx - 18.5},${top} L${cx + 18.5},${top} L${cx + 19.2},${top + 26} L${cx - 19.2},${top + 26} Z`} fill={`url(#${id}-ink)`} opacity={0.55} />
      <path d={shaft} fill="none" stroke={ART.ink} strokeWidth={1.6} strokeLinejoin="round" />
      {/* capital: echinus and abacus */}
      <path d={`M${cx - 20},${top} Q${cx - 25},${top - 4} ${cx - 25},${top - 11} L${cx + 25},${top - 11} Q${cx + 25},${top - 4} ${cx + 20},${top} Z`} fill={ART.blue} stroke={ART.ink} strokeWidth={1.4} />
      <rect x={cx - 25} y={top - 11} width={20} height={6} fill={`url(#${id}-gold)`} opacity={0.9} />
      <rect x={cx - 29} y={top - 20} width={58} height={9} rx={1} fill={ART.blue} stroke={ART.ink} strokeWidth={1.4} />
      <rect x={cx - 29} y={top - 20} width={58} height={3} fill={`url(#${id}-goldFine)`} />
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
      <Screens id={id} />

      {/* sun and engraved rays */}
      <g opacity={0.9}>
        {Array.from({ length: 22 }, (_, i) => {
          const a = Math.PI * (0.97 + (i / 21) * 1.06);
          return (
            <line
              key={i}
              x1={392 + Math.cos(a) * 160}
              y1={150 + Math.sin(a) * 160}
              x2={392 + Math.cos(a) * 520}
              y2={150 + Math.sin(a) * 520}
              stroke={ART.cream}
              strokeWidth={i % 2 ? 1 : 2.2}
              opacity={0.55}
            />
          );
        })}
        <circle cx={392} cy={150} r={132} fill="#fff3c4" opacity={0.92} />
        <circle cx={392} cy={150} r={132} fill={`url(#${id}-amber)`} opacity={0.75} />
        <circle cx={392} cy={150} r={132} fill="none" stroke={ART.goldDeep} strokeWidth={2} />
      </g>

      {/* pediment */}
      <path d="M48,226 L280,132 L512,226 Z" fill={ART.blue} stroke={ART.ink} strokeWidth={2} strokeLinejoin="round" />
      <path d="M48,226 L280,132 L512,226 Z" fill={`url(#${id}-gold)`} mask={`url(#${id}-litTop)`} opacity={0.65} />
      <path d="M82,217 L280,150 L478,217 Z" fill={ART.blueDeep} stroke={ART.ink} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M82,217 L280,150 L478,217 Z" fill={`url(#${id}-ink)`} opacity={0.35} />
      {/* tympanum emblem */}
      <circle cx={280} cy={194} r={15} fill={ART.gold} stroke={ART.ink} strokeWidth={1.6} />
      <path d="M273,203 V187 M280,203 V187 M287,203 V187 M270,186 H290 M269,204 H291" stroke={ART.ink} strokeWidth={2} strokeLinecap="round" />
      {/* acroteria */}
      <path d="M272,134 Q280,112 288,134 Z" fill={ART.gold} stroke={ART.ink} strokeWidth={1.4} />
      <path d="M46,226 Q38,206 58,212 Z M514,226 Q522,206 502,212 Z" fill={ART.gold} stroke={ART.ink} strokeWidth={1.4} />

      {/* cornice */}
      <rect x={52} y={226} width={456} height={13} fill={ART.blue} stroke={ART.ink} strokeWidth={1.8} />
      <rect x={52} y={226} width={456} height={4} fill={`url(#${id}-goldFine)`} />
      <rect x={58} y={239} width={444} height={4} fill={ART.ink} />

      {/* frieze: triglyphs and metopes */}
      <rect x={66} y={243} width={428} height={32} fill={ART.blue} stroke={ART.ink} strokeWidth={1.6} />
      <rect x={66} y={243} width={428} height={32} fill={`url(#${id}-gold)`} mask={`url(#${id}-litL)`} opacity={0.5} />
      {triglyphs.map((x) => (
        <g key={x}>
          <rect x={x - 9} y={245} width={18} height={28} fill={ART.blueDeep} stroke={ART.ink} strokeWidth={1.1} />
          <path d={`M${x - 3},247 V271 M${x + 3},247 V271`} stroke={ART.ink} strokeWidth={1.6} />
        </g>
      ))}

      {/* architrave */}
      <rect x={70} y={275} width={420} height={23} fill={ART.blue} stroke={ART.ink} strokeWidth={1.6} />
      <rect x={70} y={275} width={420} height={6} fill={`url(#${id}-goldFine)`} />
      <rect x={70} y={292} width={420} height={6} fill={`url(#${id}-ink)`} opacity={0.6} />

      {/* back wall between the columns, in shadow */}
      <rect x={82} y={298} width={396} height={238} fill={ART.ink} opacity={0.88} />
      <rect x={82} y={298} width={396} height={238} fill={`url(#${id}-gold)`} opacity={0.12} />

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
          <rect x={x} y={y} width={w} height={h} fill={ART.blue} stroke={ART.ink} strokeWidth={1.6} />
          <rect x={x} y={y} width={w} height={5} fill={`url(#${id}-gold)`} />
          <rect x={x} y={y + h - 5} width={w} height={5} fill={`url(#${id}-ink)`} opacity={0.55} />
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Tool vignettes (card headers)                                                               */
/* ------------------------------------------------------------------------------------------ */

function VignetteFrame({ id, children, label }: { id: string; children: ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 320 160" className="h-auto w-full" aria-hidden={label ? undefined : true} role={label ? "img" : undefined}>
      {label && <title>{label}</title>}
      <Screens id={id} />
      <rect width="320" height="160" fill={ART.parchment} />
      <circle cx="250" cy="44" r="34" fill={`url(#${id}-gold)`} />
      <circle cx="250" cy="44" r="34" fill="none" stroke={ART.goldDeep} strokeWidth="1.2" />
      <path d="M0,138 C60,128 110,134 160,130 C220,125 270,132 320,128 V160 H0Z" fill={ART.blueSoft} opacity="0.35" />
      {children}
      <rect x="0.5" y="0.5" width="319" height="159" fill="none" stroke={ART.ink} strokeOpacity="0.15" />
    </svg>
  );
}

/** Startup health: a colonnade whose columns rise like a bar chart, with the growth line above. */
export function StartupVignette({ id }: { id: string }) {
  const bars = [44, 62, 78, 98, 118];
  return (
    <VignetteFrame id={id}>
      <rect x="40" y="136" width="210" height="8" fill={ART.blue} stroke={ART.ink} strokeWidth="1.2" />
      {bars.map((h, i) => {
        const x = 52 + i * 40;
        return (
          <g key={i} className="vg-bar" style={{ "--i": i } as CSSProperties}>
            <rect x={x} y={136 - h} width="26" height={h} fill={ART.blue} stroke={ART.ink} strokeWidth="1.2" />
            <rect x={x} y={136 - h} width="26" height={h} fill={`url(#${id}-gold)`} mask={`url(#${id}-litL)`} />
            <path d={`M${x + 9},${139 - h} V134 M${x + 17},${139 - h} V134`} stroke={ART.ink} strokeWidth="1" opacity="0.6" />
            <rect x={x - 4} y={130 - h} width="34" height="6" fill={ART.blue} stroke={ART.ink} strokeWidth="1.2" />
          </g>
        );
      })}
      <path d="M48,96 L104,82 L150,66 L196,40 L244,20" pathLength={1} className="vg-draw" fill="none" stroke={ART.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M232,18 L246,19 L241,32" fill="none" stroke={ART.ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {[[48, 96], [104, 82], [150, 66], [196, 40]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" fill={ART.gold} stroke={ART.ink} strokeWidth="1.5" />
      ))}
    </VignetteFrame>
  );
}

/** Transaction scan: a ledger page under a magnifying glass that reveals Benford's first-digit curve. */
export function FraudVignette({ id }: { id: string }) {
  const benford = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
  return (
    <VignetteFrame id={id}>
      {/* ledger */}
      <g transform="rotate(-4 120 84)">
        <rect x="40" y="22" width="150" height="116" fill={ART.cream} stroke={ART.ink} strokeWidth="1.4" />
        <rect x="40" y="22" width="150" height="16" fill={ART.blue} />
        <rect x="40" y="22" width="150" height="16" fill={`url(#${id}-gold)`} mask={`url(#${id}-litL)`} />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <line x1="46" x2="184" y1={50 + i * 11} y2={50 + i * 11} stroke={ART.ink} strokeOpacity="0.18" />
            <rect x="50" y={44 + i * 11} width={30 + ((i * 37) % 40)} height="3" rx="1.5" fill={ART.ink} opacity="0.35" />
            <rect x={150 - ((i * 13) % 12)} y={44 + i * 11} width={28 + ((i * 13) % 12)} height="3" rx="1.5" fill={i === 5 ? "#dc3c3d" : ART.ink} opacity={i === 5 ? 0.9 : 0.5} />
          </g>
        ))}
        <line x1="138" x2="138" y1="38" y2="138" stroke={ART.ink} strokeOpacity="0.2" />
      </g>
      {/* magnifier: slides in over the ledger while the card is hovered */}
      <g className="vg-glass">
      <line x1="262" y1="128" x2="292" y2="152" stroke={ART.ink} strokeWidth="10" strokeLinecap="round" />
      <line x1="262" y1="128" x2="292" y2="152" stroke={ART.blue} strokeWidth="5" strokeLinecap="round" />
      <circle cx="226" cy="92" r="50" fill={ART.cream} stroke={ART.ink} strokeWidth="2" />
      <circle cx="226" cy="92" r="45" fill="none" stroke={ART.blue} strokeWidth="6" />
      <circle cx="226" cy="92" r="45" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="6" />
      {benford.map((p, i) => {
        const h = p * 1.5;
        return <rect key={i} x={196 + i * 7} y={116 - h} width="5" height={h} fill={ART.blue} />;
      })}
      <path d={benford.map((p, i) => `${i ? "L" : "M"}${198.5 + i * 7},${116 - p * 1.5 - 4}`).join(" ")} fill="none" stroke="#c2561f" strokeWidth="1.6" />
      <line x1="192" x2="262" y1="117" y2="117" stroke={ART.ink} strokeWidth="1" />
      </g>
    </VignetteFrame>
  );
}

/** Statement forensics: a balance on a column, weighing two years of statements. */
export function StatementsVignette({ id }: { id: string }) {
  const doc = (x: number, y: number) => (
    <g>
      <rect x={x} y={y} width="46" height="58" fill={ART.cream} stroke={ART.ink} strokeWidth="1.3" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={x + 6} y={y + 8 + i * 8} width={i % 3 === 0 ? 34 : 24} height="2.6" rx="1.3" fill={ART.ink} opacity={i % 3 === 0 ? 0.6 : 0.3} />
      ))}
    </g>
  );
  return (
    <VignetteFrame id={id}>
      {/* column stand */}
      <rect x="146" y="44" width="28" height="86" fill={ART.blue} stroke={ART.ink} strokeWidth="1.3" />
      <rect x="146" y="44" width="28" height="86" fill={`url(#${id}-gold)`} mask={`url(#${id}-litL)`} />
      <path d="M155,47 V128 M165,47 V128" stroke={ART.ink} strokeWidth="1" opacity="0.6" />
      <rect x="132" y="128" width="56" height="10" fill={ART.blue} stroke={ART.ink} strokeWidth="1.3" />
      <rect x="140" y="38" width="40" height="7" fill={ART.blue} stroke={ART.ink} strokeWidth="1.3" />
      {/* tilted beam: tips from level while the card is hovered */}
      <g className="vg-beam">
      <g transform="rotate(-7 160 34)">
        <rect x="62" y="31" width="196" height="6" rx="3" fill={ART.ink} />
        <circle cx="160" cy="34" r="7" fill={ART.gold} stroke={ART.ink} strokeWidth="1.5" />
        <path d="M70,37 L50,92 M70,37 L90,92 M250,37 L230,92 M250,37 L270,92" stroke={ART.ink} strokeWidth="1" />
        <path d="M44,92 H96 Q92,102 70,102 Q48,102 44,92 Z" fill={ART.blue} stroke={ART.ink} strokeWidth="1.3" />
        <path d="M224,92 H276 Q272,102 250,102 Q228,102 224,92 Z" fill={ART.blue} stroke={ART.ink} strokeWidth="1.3" />
        {doc(47, 34)}
        {doc(227, 34)}
      </g>
      </g>
    </VignetteFrame>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Medallion icons (line drawings in a gold ring)                                               */
/* ------------------------------------------------------------------------------------------ */

export type ToolKind = "startup" | "fraud" | "statements";

const ICON_PATHS: Record<ToolKind, ReactNode> = {
  startup: (
    <>
      <path d="M5 19h14" />
      <path d="M7 19v-5M11 19v-8M15 19v-6" />
      <path d="M5 11l4-3 4 2 6-5" />
      <path d="M16 5h3v3" />
    </>
  ),
  fraud: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
      <path d="M8 13v-2M10.5 13V8.5M13 13v-1" />
    </>
  ),
  statements: (
    <>
      <path d="M12 4v16M8 20h8" />
      <path d="M5 7h14" />
      <path d="M5 7l-2.5 6a2.5 2 0 0 0 5 0L5 7zM19 7l-2.5 6a2.5 2 0 0 0 5 0L19 7z" />
    </>
  ),
};

export function Medallion({ kind, className = "" }: { kind: ToolKind; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border-2 border-[#e9c75c] bg-surface text-accent shadow-[inset_0_0_0_3px_var(--surface),inset_0_0_0_4px_rgba(26,33,96,0.18)] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {ICON_PATHS[kind]}
      </svg>
    </span>
  );
}

export const VIGNETTES: Record<ToolKind, (p: { id: string }) => ReactNode> = {
  startup: StartupVignette,
  fraud: FraudVignette,
  statements: StatementsVignette,
};
