import Link from "next/link";
import { CountUp } from "@/components/motion";
import { StatusBadge, StatusIcon, type Tone } from "@/components/ui";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";
import { fmtMoney, fmtMonths, fmtPct, fmtRatio } from "@/lib/format";
import { analyzeStartup, SAMPLE_STARTUP, type Metric, type Status } from "@/lib/startup";

const SHOWN = ["runway", "burnMultiple", "ltvCac"];
const METER: Partial<Record<Tone, string>> = {
  good: "var(--good)",
  warn: "var(--warn)",
  bad: "var(--critical)",
};

const tone = (s: Status): Tone => (s === "good" ? "good" : s === "warn" ? "warn" : s === "bad" ? "bad" : "neutral");

function value(m: Metric, months: Dict["startup"]["months"]) {
  switch (m.display) {
    case "money":
      return fmtMoney(m.value);
    case "months":
      return fmtMonths(m.value, months);
    case "ratio":
      return fmtRatio(m.value, 1);
    case "pct":
      return fmtPct(m.value, 1);
  }
}

/** The startup analyzer's real result on its example data, shown in the hero as the product itself. */
export function HeroPanel({ lang, t, className = "" }: { lang: Lang; t: Dict; className?: string }) {
  const r = analyzeStartup(SAMPLE_STARTUP, lang);
  const score = r.score ?? 0;
  const scoreTone: Tone = score >= 75 ? "good" : score >= 50 ? "warn" : "bad";
  const metrics = SHOWN.map((k) => r.metrics.find((m) => m.key === k)).filter((m): m is Metric => !!m);
  const p = t.home.panel;

  return (
    <div
      role="group"
      aria-label={`${p.label}: ${p.title}`}
      className={`hero-panel rounded-xl border border-ink/15 bg-surface/95 p-5 short:p-4 shadow-[0_18px_40px_-12px_rgba(26,33,96,0.35)] backdrop-blur-sm ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-xs font-bold uppercase tracking-[0.18em] text-accent">{p.label}</p>
        <span className="text-xs text-ink-2">{t.startup.scoreTitle}</span>
      </div>
      <p className="mt-1 font-display text-xl font-semibold leading-tight short:text-lg">{p.title}</p>

      <div className="mt-3 flex items-end justify-between gap-3 short:mt-2">
        <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums] short:text-5xl">
          <CountUp value={score} />
          <span className="text-xl font-normal text-ink-2"> / 100</span>
        </p>
        <StatusBadge tone={scoreTone}>{r.scoreLabel}</StatusBadge>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <div className="hero-meter h-full origin-left rounded-full" style={{ width: `${score}%`, background: METER[scoreTone] }} />
      </div>

      <dl className="mt-4 short:mt-3 divide-y divide-line border-t border-line">
        {metrics.map((m) => (
          <div key={m.key} className="flex items-center justify-between gap-3 py-2 text-sm short:py-1">
            <dt className="flex items-center gap-2 text-ink-2">
              <StatusIcon tone={tone(m.status)} />
              {m.label}
            </dt>
            <dd className="tabular font-display text-lg font-semibold">{value(m, t.startup.months)}</dd>
          </div>
        ))}
      </dl>

      <Link href={`/${lang}/startup`} className="link-arrow mt-3 short:mt-1 inline-flex min-h-11 items-center gap-1.5 font-display text-lg font-semibold text-accent">
        <span className="link-draw">{p.open}</span>
        <Arrow />
      </Link>
    </div>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`m-arrow h-4 w-4 ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}
