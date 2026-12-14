import type { CSSProperties } from "react";
import { Arrow, DISCIPLINES, Icon, TOOL_ICONS, TOOL_SLUGS, TOOL_TONES, Logo } from "@/components/brand";
import { StatusIcon } from "@/components/ui";
import { fmtJuta, fmtShare, verdicts, zoneTone } from "@/components/umkm";
import { TEST_CASES } from "@/data/dataset";
import type { Dict } from "@/i18n/dictionaries";
import { analyzeUmkm, type Zone } from "@/lib/umkm";

export { Arrow };

/** The case shown in the hero: Waspada, one red flag, so all three decisions have something to say. */
export const HERO_CASE = "W08";

const ZONE_ORDER = ["sehat", "waspada", "berisiko"] as const;
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
/**
 * The hero's window rises from 440ms; its results draw as it lands: the four zone bars in reading order,
 * the gaps shrinking, then the status they add up to (globals.css, the one entrance).
 */
const BAR_AT = [760, 840, 905, 955];
const STATUS_AT = 1000;

/**
 * The SME check's real result on one of the group's test cases, shown in the hero as the product itself:
 * the figures, the four indicators, the status with its red flags, and the three decisions.
 */
export function ProductWindow({ t, className = "" }: { t: Dict; className?: string }) {
  const w = TEST_CASES.find((c) => c.code === HERO_CASE)!;
  const r = analyzeUmkm(w);
  const u = t.umkm;
  const d = u.decisions;
  const v = verdicts(r, u);
  const p = t.home.panel;
  const label = p.label(w.code);

  const figures = [
    { label: u.fields.pendapatan, value: w.pendapatan },
    { label: u.fields.biaya, value: w.biaya },
    { label: u.laba, value: r.laba },
    { label: u.fields.kas, value: w.kas },
    { label: u.fields.piutang, value: w.piutang },
    { label: u.fields.utang, value: w.utang },
  ];

  const decisions = [
    { title: d.accounting.title, verdict: v.accounting, codes: r.decisions.accounting, count: p.counts.accounting(r.decisions.accounting.length) },
    { title: d.legal.title, verdict: v.legal, codes: r.decisions.legal, count: r.decisions.legal.length ? p.counts.legal(r.decisions.legal.length) : "" },
    { title: d.management.title, verdict: v.management, codes: r.decisions.management, count: p.counts.management(r.decisions.management.length) },
  ];

  return (
    <div
      role="group"
      aria-label={`${t.tools.umkm}, ${label}`}
      className={`rounded-[1.75rem] border border-white/80 bg-white/60 p-1.5 shadow-float backdrop-blur-xl sm:p-2 ${className}`}
    >
      <div className="flex overflow-hidden rounded-[1.4rem] border border-line bg-surface text-left">
        {/* Sidebar: the four tools, the SME check open */}
        <div className="hidden w-60 shrink-0 flex-col border-r border-line bg-page p-4 lg:flex">
          <div className="flex items-center gap-2 px-1.5">
            <Logo className="h-7 w-7" />
            <span className="text-lg font-bold tracking-[-0.04em]">fivisor</span>
          </div>
          <p className="mt-7 px-2 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-muted">{t.nav.tools}</p>
          <ul className="mt-2 space-y-1">
            {TOOL_SLUGS.map((s) => (
              <li key={s}>
                <span
                  className={`flex h-10 items-center gap-2.5 rounded-xl px-2 text-sm font-medium ${s === "umkm" ? "bg-surface text-ink shadow-[0_1px_3px_rgba(13,27,51,0.1)]" : "text-ink-2"}`}
                >
                  <span className="tile h-7 w-7 rounded-lg" data-tone={TOOL_TONES[s]}>
                    <Icon name={TOOL_ICONS[s]} className="h-4 w-4" />
                  </span>
                  {t.tools[s]}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-auto rounded-2xl border border-line bg-surface p-3 text-[0.8125rem] leading-snug">
            <p className="font-semibold">{p.decisions}</p>
            <ul className="mt-2 space-y-1.5">
              {DISCIPLINES.map((x, n) => (
                <li key={x.key} className="flex items-center gap-2 text-ink-2" data-tone={x.tone}>
                  <span className="h-2 w-2 rounded-full bg-[var(--tone)]" aria-hidden="true" />
                  {[d.accounting.title, d.legal.title, d.management.title][n]}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="min-w-0 flex-1 p-3.5 sm:p-5">
          {/* Title bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted">{t.tools.umkm}</p>
              <p className="text-lg font-semibold tracking-[-0.02em]">{label}</p>
            </div>
            <p className="pill px-3 py-1.5 text-xs" data-tone="good">
              <Icon name="lock" className="h-3.5 w-3.5" />
              {p.browser}
            </p>
          </div>

          {/* The five figures and the profit they give, Rp million */}
          <dl className="mt-4 hidden grid-cols-3 gap-2 sm:grid xl:grid-cols-6">
            {figures.map((f) => (
              <div key={f.label} className="rounded-xl bg-surface-2 px-3 py-2">
                <dt className="truncate text-[0.6875rem] font-medium text-muted">{f.label}</dt>
                <dd className="tabular text-sm font-semibold">{fmtJuta(f.value, u.suffix)}</dd>
              </div>
            ))}
          </dl>

          {/* The four indicators */}
          <dl className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
            {r.indicators.map((i, n) => (
              <div key={i.key} className="rounded-2xl border border-line p-3 sm:p-3.5" data-tone={zoneTone(i.zone)}>
                <dt className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium leading-snug text-ink-2">{u.indicators[i.key].name}</span>
                  <span className="pill hidden px-2 py-0.5 text-[0.6875rem] sm:inline-flex">{u.zones[i.zone]}</span>
                </dt>
                <dd className="mt-2">
                  <span className="tabular block text-2xl font-semibold tracking-[-0.03em] sm:text-[1.75rem]">{fmtShare(i.value)}</span>
                  <span className="pill mt-1 px-2 py-0.5 text-[0.6875rem] sm:hidden">{u.zones[i.zone]}</span>
                  <ZoneStrip zone={i.zone} d={BAR_AT[n]} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-2.5 grid gap-2.5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]">
            {/* Status and red flags */}
            <div className="rounded-2xl p-4" data-tone={zoneTone(r.status)} style={{ background: "linear-gradient(160deg, var(--tone-soft), #fff 85%)" }}>
              <p className="text-xs font-medium text-ink-2">{u.statusTitle}</p>
              <p className="e-up mt-1 font-serif text-5xl italic leading-none text-[var(--tone-ink)]" style={delay(STATUS_AT)}>
                {u.zones[r.status]}
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-ink-2">
                <StatusIcon tone={zoneTone(r.status)} />
                {u.statusNote(r.berisiko, r.waspada)}
              </p>
              <p className="mt-4 text-xs font-medium text-ink-2">{u.flagsTitle}</p>
              <ul className="mt-1.5 space-y-1.5">
                {r.flags.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[0.8125rem] leading-snug">
                    <span className="tabular rounded-md bg-critical-soft px-1.5 py-0.5 text-[0.6875rem] font-semibold text-critical-ink">{f}</span>
                    <span className="pt-px">{u.flags[f].name}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* The three decisions */}
            <ol className="grid gap-2.5" aria-label={p.decisions}>
              {decisions.map((x, n) => (
                <li key={x.title} className="flex gap-3 rounded-2xl border border-line p-3" data-tone={DISCIPLINES[n].tone}>
                  <span className="tile h-9 w-9 rounded-xl">
                    <Icon name={DISCIPLINES[n].icon} className="h-[1.1rem] w-[1.1rem]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-sm font-semibold">{x.title}</span>
                      {x.count && <span className="text-[0.6875rem] font-medium text-[var(--tone-ink)]">{x.count}</span>}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-snug text-ink-2">{x.verdict}</p>
                    {x.codes.length > 0 && (
                      <p className="mt-1.5 hidden flex-wrap gap-1 sm:flex">
                        {x.codes.slice(0, 5).map((c) => (
                          <span key={c} className="tabular rounded-md bg-[var(--tone-soft)] px-1.5 py-0.5 text-[0.6875rem] font-semibold text-[var(--tone-ink)]">
                            {c}
                          </span>
                        ))}
                        {x.codes.length > 5 && <span className="px-1 text-[0.6875rem] font-medium text-muted">+{x.codes.length - 5}</span>}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Three segments, Sehat to Berisiko; the indicator's own zone is solid. */
function ZoneStrip({ zone, d }: { zone: Zone; d: number }) {
  return (
    <span className="mt-2.5 grid grid-cols-3 gap-1" aria-hidden="true">
      {ZONE_ORDER.map((z) => (
        <span key={z} data-tone={zoneTone(z)} className="h-1.5 overflow-hidden rounded-full bg-[var(--tone-soft)]">
          {z === zone && <span className="e-bar block h-full rounded-full bg-[var(--tone)]" style={delay(d)} />}
        </span>
      ))}
    </span>
  );
}
