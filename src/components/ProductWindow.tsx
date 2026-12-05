import Link from "next/link";
import { StatusBadge, StatusIcon, type Tone } from "@/components/ui";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";
import { fmtMoney, fmtMonths, fmtPct, fmtRatio } from "@/lib/format";
import { analyzeStartup, SAMPLE_STARTUP, type Metric, type ProjectionPoint, type Status } from "@/lib/startup";

const SHOWN = ["runway", "burnMultiple", "ltvCac"];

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

/**
 * The startup analyzer's real result on its example company, shown in the hero as the product
 * itself: the health score with its three key metrics, and the 36-month cash projection.
 */
export function ProductWindow({ lang, t, className = "" }: { lang: Lang; t: Dict; className?: string }) {
  const r = analyzeStartup(SAMPLE_STARTUP, lang);
  const score = r.score ?? 0;
  const scoreTone: Tone = score >= 75 ? "good" : score >= 50 ? "warn" : "bad";
  const metrics = SHOWN.map((k) => r.metrics.find((m) => m.key === k)).filter((m): m is Metric => !!m);
  const p = t.home.panel;

  return (
    <div
      role="group"
      aria-label={`${t.tools.startup}, ${p.label}`}
      className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_8px_24px_rgba(25,28,53,0.06)] ${className}`}
    >
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5">
        <p className="text-[0.9375rem]">
          <span className="font-medium text-ink">{t.tools.startup}</span>
          <span className="text-muted"> · {p.label}</span>
        </p>
        <Link href={`/${lang}/startup`} className="group hidden min-h-10 items-center gap-1.5 text-sm text-accent hover:text-accent-strong sm:inline-flex">
          {p.open}
          <Arrow />
        </Link>
      </div>

      <div className="grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
        <div className="border-line p-5 md:border-r">
          <p className="text-sm text-ink-2">{t.startup.scoreTitle}</p>
          <p className="tabular mt-3 text-5xl font-medium leading-none tracking-[-0.02em]">
            <span className="ledger-total">{score}</span>
            <span className="text-lg font-normal text-muted"> / 100</span>
          </p>
          <div className="mt-4">
            <StatusBadge tone={scoreTone}>{r.scoreLabel}</StatusBadge>
          </div>
          <dl className="mt-5 border-t border-line">
            {metrics.map((m) => (
              <div key={m.key} className="flex h-10 items-center justify-between gap-3 border-b border-line text-sm last:border-b-0">
                <dt className="flex items-center gap-2 text-ink-2">
                  <StatusIcon tone={tone(m.status)} />
                  {m.label}
                </dt>
                <dd className="tabular font-medium text-ink">{value(m, t.startup.months)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hidden p-5 md:block">
          <p className="text-sm text-ink-2">{p.cash}</p>
          <CashLine points={r.projection} today={p.today} month={p.month} />
        </div>
      </div>
    </div>
  );
}

/** The cash projection as one accent line on a muted grid, with a zero line when it is crossed. */
function CashLine({ points, today, month }: { points: ProjectionPoint[]; today: string; month: (m: number) => string }) {
  const W = 560;
  const H = 200;
  const L = 52;
  const B = 24;
  const cash = points.map((p) => p.cash);
  const max = Math.max(...cash, 0);
  const min = Math.min(...cash, 0);
  const span = max - min || 1;
  const step = niceStep(span / 3);
  const top = Math.ceil(max / step) * step;
  const bottom = Math.floor(min / step) * step;
  const x = (m: number) => L + (m / (points.length - 1)) * (W - L - 8);
  const y = (v: number) => 8 + ((top - v) / (top - bottom || 1)) * (H - B - 8);
  const ticks: number[] = [];
  for (let v = bottom; v <= top + 1e-6; v += step) ticks.push(v);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(p.month).toFixed(1)},${y(p.cash).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full" role="img" aria-label={`${fmtMoney(cash[0])} → ${fmtMoney(last.cash)}`}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke={v === 0 ? "var(--axis)" : "var(--grid)"} strokeWidth={1} strokeDasharray={v === 0 ? "3 3" : undefined} />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)" className="tabular">
            {fmtMoney(v, { compact: true })}
          </text>
        </g>
      ))}
      {[0, 12, 24, 36].map((m) => (
        <text key={m} x={x(m)} y={H - 6} textAnchor={m === 0 ? "start" : m === 36 ? "end" : "middle"} fontSize="11" fill="var(--muted)">
          {m === 0 ? today : month(m)}
        </text>
      ))}
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={x(0)} cy={y(cash[0])} r={3.5} fill="var(--surface)" stroke="var(--accent)" strokeWidth={2} />
    </svg>
  );
}

function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`m-arrow h-4 w-4 ${className}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}
