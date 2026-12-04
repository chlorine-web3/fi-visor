import type { ReactNode } from "react";

export type Tone = "good" | "warn" | "serious" | "bad" | "neutral";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(26,33,96,0.06)] ${className}`}>{children}</section>;
}

export function PageHeader({ title, lead, icon }: { title: string; lead: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-6 flex items-start gap-4 sm:gap-5">
      {icon}
      <div className="min-w-0 space-y-2">
        <h1 className="text-balance font-display text-[2.1rem] font-semibold leading-tight sm:text-5xl">{title}</h1>
        <p className="max-w-3xl text-lg text-ink-2">{lead}</p>
      </div>
    </div>
  );
}

const TONE_COLOR: Record<Tone, string> = {
  good: "var(--good)",
  warn: "var(--warn)",
  serious: "var(--serious)",
  bad: "var(--critical)",
  neutral: "var(--axis)",
};

/** Status indicator: icon + text label so meaning never depends on color alone. */
export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface-2 px-2 py-0.5 text-xs font-medium text-ink">
      <StatusIcon tone={tone} />
      {children}
    </span>
  );
}

export function StatusIcon({ tone, size = 12 }: { tone: Tone; size?: number }) {
  const c = TONE_COLOR[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" aria-hidden="true" className="shrink-0">
      {tone === "good" && (
        <>
          <circle cx="6" cy="6" r="6" fill={c} />
          <path d="M3.3 6.2 5.1 8 8.8 4.2" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {(tone === "warn" || tone === "serious") && (
        <>
          <path d="M6 0.6 11.6 11H0.4Z" fill={c} />
          <rect x="5.3" y="4" width="1.4" height="3.6" rx="0.7" fill="#0b0b0b" />
          <circle cx="6" cy="9.2" r="0.8" fill="#0b0b0b" />
        </>
      )}
      {tone === "bad" && (
        <>
          <circle cx="6" cy="6" r="6" fill={c} />
          <path d="M4 4 8 8M8 4 4 8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {tone === "neutral" && <circle cx="6" cy="6" r="5" fill="none" stroke={c} strokeWidth="2" />}
    </svg>
  );
}

/** Horizontal meter: 0–100 score with severity fill. */
export function ScoreMeter({ value, tone, label }: { value: number; tone: Tone; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v)}
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
    >
      <div className="h-full rounded-full" style={{ width: `${v}%`, background: TONE_COLOR[tone] }} />
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "secondary",
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-1.5 font-display text-base font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-ink text-cream hover:bg-accent"
      : "border border-ink/40 bg-surface text-ink hover:bg-surface-2";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

export function ErrorList({ errors, title }: { errors: string[]; title: string }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className="rounded-lg border border-line bg-surface-2 p-3 text-sm">
      <p className="mb-1 flex items-center gap-2 font-medium">
        <StatusIcon tone="bad" /> {title}
      </p>
      <ul className="list-disc space-y-0.5 pl-8 text-ink-2">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}

export function NumberField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  hint?: string;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center rounded-lg border border-line bg-surface focus-within:outline-2 focus-within:outline-accent">
        {prefix && <span className="pl-3 text-sm text-ink-2">{prefix}</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(fmtInput(value))}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="tabular min-h-11 w-full min-w-0 bg-transparent px-3 py-2 outline-none"
        />
        {suffix && <span className="whitespace-nowrap pr-3 text-sm text-ink-2">{suffix}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-ink-2">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Parse a user-typed number: tolerates thousands separators, spaces and currency symbols. */
export function toNumber(s: string): number {
  const cleaned = s.replace(/[,\s$€£%]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === ".") return Number.NaN;
  if (!/^-?\d*\.?\d*$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

/** Re-display a typed number with thousands separators ("2400000" → "2,400,000"); leaves invalid text untouched. */
export function fmtInput(s: string): string {
  const n = toNumber(s);
  return Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: 10 }) : s;
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
