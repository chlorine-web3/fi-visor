import type { CSSProperties, ReactNode } from "react";

/** The colour sets of globals.css: the three disciplines, the sun accent and the four zone tones. */
export type ToneName = "acc" | "law" | "mgmt" | "sun" | "good" | "warn" | "bad" | "neutral";

/** The four tools, their icons and colours. Shared by the header, the footer and the home page. */
export const TOOL_SLUGS = ["umkm", "startup", "fraud", "statements"] as const;
export type ToolSlug = (typeof TOOL_SLUGS)[number];
export const TOOL_ICONS = { umkm: "store", startup: "rocket", fraud: "search", statements: "doc" } as const;
export const TOOL_TONES = { umkm: "mgmt", startup: "acc", fraud: "law", statements: "sun" } as const;

/** The three decisions, in order, with their colour and icon. */
export const DISCIPLINES = [
  { key: "accounting", tone: "acc", icon: "calc" },
  { key: "legal", tone: "law", icon: "scale" },
  { key: "management", tone: "mgmt", icon: "flag" },
] as const;

const PATHS = {
  calc: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M8 20h8M5 7.5h14" />
      <path d="M5 7.5 2.5 13a2.6 2.6 0 0 0 5 0L5 7.5ZM19 7.5 16.5 13a2.6 2.6 0 0 0 5 0L19 7.5Z" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4h11l-2.5 4L17 12H6" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14" />
      <path d="M5 19 13 11" />
    </>
  ),
  store: (
    <>
      <path d="M4.5 10.5V20h15v-9.5" />
      <path d="M3 10.5 5 4h14l2 6.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  cap: (
    <>
      <path d="M2.5 9 12 4.5 21.5 9 12 13.5Z" />
      <path d="M6.5 11v4.5c3 2.2 8 2.2 11 0V11M21.5 9v5.5" />
    </>
  ),
  bank: (
    <>
      <path d="M3 10 12 4l9 6M5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3 20h18" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 19.5 6v6c0 4.3-3.2 7.6-7.5 8.6-4.3-1-7.5-4.3-7.5-8.6V6Z" />
      <path d="m8.8 12 2.3 2.3 4.2-4.6" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4.5 20.5 19h-17Z" />
      <path d="M12 10v4M12 16.5h.01" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.8" />
      <rect x="13" y="4" width="7" height="7" rx="1.8" />
      <rect x="4" y="13" width="7" height="7" rx="1.8" />
      <rect x="13" y="13" width="7" height="7" rx="1.8" />
    </>
  ),
  pencil: (
    <>
      <path d="M4.5 19.5h4l10-10-4-4-10 10Z" />
      <path d="m12.5 7.5 4 4" />
    </>
  ),
  rocket: (
    <>
      <path d="M9.5 14.5 7 12c1.2-4.2 4.8-7.6 12.5-8.5-.9 7.7-4.3 11.3-8.5 12.5Z" />
      <path d="M7 12H4l2.5-3.5h4M12 17v3l3.5-2.5v-4" />
      <circle cx="15" cy="9" r="1.4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  doc: (
    <>
      <path d="M7 3.5h7l4.5 4.5v12.5H7Z" />
      <path d="M14 3.5V8h4.5M10 13h5.5M10 16.5h5.5" />
    </>
  ),
  book: (
    <>
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5Z" />
      <path d="M5 20.5V5.5M19 18v3H7.5" />
    </>
  ),
  table: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10" />
    </>
  ),
  pulse: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5Z" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/** A coloured word in a headline. */
export function Chip({ tone, icon, children }: { tone: ToneName; icon?: IconName; children: ReactNode }) {
  return (
    <span className="chip" data-tone={tone}>
      {icon && (
        <span className="chip__tile" aria-hidden="true">
          <Icon name={icon} className="" />
        </span>
      )}
      {children}
    </span>
  );
}

/**
 * Copy with coloured words: "Satu laporan, [tiga] pertanyaan" sets "tiga" as a chip.
 * The n-th bracketed word takes the n-th tone and icon.
 */
export function ChipText({
  text,
  tones,
  icons = [],
  rise,
}: {
  text: string;
  tones: readonly ToneName[];
  icons?: readonly (IconName | undefined)[];
  /** Set the words up to rise into place one after another (globals.css, "Words that rise"); start is the first word's delay in ms. */
  rise?: { start?: number };
}) {
  if (rise) return <RiseText text={text} tones={tones} icons={icons} start={rise.start ?? 0} />;
  let n = 0;
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  return (
    <>
      {parts.map((part, i) => {
        // A comma or stop right after a chip stays on the chip's line, tight against it
        const glued = i > 0 && parts[i - 1].startsWith("[") && /^[,.;:!?]/.test(part) ? 1 : 0;
        if (part.startsWith("[") && part.endsWith("]")) {
          const k = n++;
          const next = parts[i + 1];
          const mark = next && /^[,.;:!?]/.test(next) ? next[0] : "";
          const chip = (
            <Chip tone={tones[k % tones.length]} icon={icons[k]}>
              {part.slice(1, -1)}
            </Chip>
          );
          return mark ? (
            <span key={i} className="whitespace-nowrap">
              {chip}
              {/* The comma or stop sits against the chip's ground, not a space away from it */}
              <span className="-ml-[0.16em]">{mark}</span>
            </span>
          ) : (
            <span key={i}>{chip}</span>
          );
        }
        return <span key={i}>{part.slice(glued)}</span>;
      })}
    </>
  );
}

type RiseToken = { word: string } | { chip: string; mark: string; k: number };

/**
 * ChipText with every word, and every chip with its comma, in its own mask, so each can rise from below its line.
 * The delays bunch up towards the end (an ease-out over the words): the first words lead, the rest land as one wave.
 */
function RiseText({ text, tones, icons, start }: { text: string; tones: readonly ToneName[]; icons: readonly (IconName | undefined)[]; start: number }) {
  const tokens: (RiseToken | " ")[] = [];
  let n = 0;
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  parts.forEach((part, i) => {
    if (part.startsWith("[") && part.endsWith("]")) {
      const next = parts[i + 1];
      tokens.push({ chip: part.slice(1, -1), mark: next && /^[,.;:!?]/.test(next) ? next[0] : "", k: n++ });
      return;
    }
    const glued = i > 0 && parts[i - 1].startsWith("[") && /^[,.;:!?]/.test(part) ? 1 : 0;
    for (const w of part.slice(glued).split(/(\s+)/)) {
      if (w) tokens.push(/^\s+$/.test(w) ? " " : { word: w });
    }
  });

  const count = tokens.filter((x) => x !== " ").length;
  const spread = Math.min(360, 60 * (count - 1));
  let at = 0;
  return (
    <>
      {tokens.map((x, i) => {
        if (x === " ") return " ";
        const p = count > 1 ? at++ / (count - 1) : 0;
        const delay = Math.round(start + spread * (1 - (1 - p) * (1 - p)));
        return (
          <span key={i} className="w-mask">
            <span className="w-rise" style={{ "--d": `${delay}ms` } as CSSProperties}>
              {"word" in x ? (
                x.word
              ) : (
                <>
                  <Chip tone={tones[x.k % tones.length]} icon={icons[x.k]}>
                    {x.chip}
                  </Chip>
                  {x.mark && <span className="-ml-[0.16em]">{x.mark}</span>}
                </>
              )}
            </span>
          </span>
        );
      })}
    </>
  );
}

/** The same copy without the chip marks, for titles, alt text and the share image. */
export const plain = (s: string) => s.replace(/[[\]]/g, "");

export function Eyebrow({ tone, children, className = "" }: { tone?: ToneName; children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow ${className}`} data-tone={tone}>
      {children}
    </p>
  );
}

/** Fivisor's mark: three rising bars, one per decision, on a navy tile. */
export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0d1b33" />
      <rect x="8" y="15" width="4" height="9" rx="2" fill="#4b8bff" />
      <rect x="14" y="11" width="4" height="13" rx="2" fill="#ff8a3d" />
      <rect x="20" y="7" width="4" height="17" rx="2" fill="#2fc46b" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Logo />
      <span className="text-[1.3rem] font-semibold leading-none tracking-[-0.03em] text-ink">fivisor</span>
    </span>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`m-arrow h-4 w-4 ${className}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}
