import type { CSSProperties, ReactNode } from "react";
import { ChipText } from "./brand";
import { EnterOnce } from "./motion";

export type Tone = "good" | "warn" | "serious" | "bad" | "neutral";

export function Card({ children, className = "", tone }: { children: ReactNode; className?: string; tone?: string }) {
  return (
    <section data-tone={tone} className={`rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7 ${className}`}>
      {children}
    </section>
  );
}

/**
 * A page's title and lead. On the page's first showing the title's words rise one after another and the lead follows,
 * as on the home page (globals.css, the one entrance); `id` must be unique to the page and language, since Next keeps
 * visited pages in the DOM.
 */
export function PageHeader({ id, title, lead }: { id: string; title: string; lead: ReactNode }) {
  return (
    <div id={id} data-enter="" className="mb-10 max-w-3xl">
      <EnterOnce target={id} />
      <h1 className="text-balance text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.04em] sm:text-[3.4rem]">
        <ChipText text={title} tones={["acc"]} rise={{}} />
      </h1>
      <p className="e-up mt-4 text-lg leading-relaxed text-ink-2" style={{ "--d": "200ms" } as CSSProperties}>
        {lead}
      </p>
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

/** Status: a small mark in its semantic colour plus a text label, so meaning never depends on colour alone. */
export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-ink-2">
      <StatusIcon tone={tone} size={10} />
      {children}
    </span>
  );
}

/** Status mark: a different small shape per tone (circle, triangle, square, ring) in its semantic colour. */
export function StatusIcon({ tone, size = 10 }: { tone: Tone; size?: number }) {
  const c = TONE_COLOR[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" className="shrink-0">
      {tone === "good" && <circle cx="5" cy="5" r="4" fill={c} />}
      {(tone === "warn" || tone === "serious") && <path d="M5 0.8 9.4 9H0.6Z" fill={c} />}
      {tone === "bad" && <rect x="1" y="1" width="8" height="8" rx="1" fill={c} />}
      {tone === "neutral" && <circle cx="5" cy="5" r="3.5" fill="none" stroke={c} strokeWidth="1.5" />}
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
    "btn !min-h-11 !px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
  const styles = variant === "primary" ? "btn-primary" : "btn-secondary";
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

export function ErrorList({ errors, title }: { errors: string[]; title: string }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className="rounded-2xl bg-critical-soft p-4 text-sm">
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
      <label htmlFor={id} className="block text-sm font-medium text-ink-2">
        {label}
      </label>
      <div className="flex items-center rounded-xl border border-line bg-surface transition-colors hover:border-rule focus-within:border-accent focus-within:outline-3 focus-within:outline-offset-0 focus-within:outline-accent/15">
        {prefix && <span className="pl-3 text-sm text-muted">{prefix}</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => onChange(fmtInput(value))}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="tabular min-h-11 w-full min-w-0 bg-transparent px-3 py-2 font-medium outline-none"
        />
        {suffix && <span className="whitespace-nowrap pr-3 text-sm text-muted">{suffix}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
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
