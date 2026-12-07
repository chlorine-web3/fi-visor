import Link from "next/link";
import { StatusIcon } from "@/components/ui";
import { fmtShare, verdicts, zoneTone } from "@/components/umkm";
import { TEST_CASES } from "@/data/dataset";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";
import { analyzeUmkm } from "@/lib/umkm";

/** The case shown in the hero: Waspada, one red flag, so all three decisions have something to say. */
export const HERO_CASE = "W08";

/**
 * The SME check's real result on one of the group's test cases, shown in the hero as the product itself:
 * the status and its four indicators, then the accounting, legal and management decisions.
 */
export function ProductWindow({ lang, t, className = "" }: { lang: Lang; t: Dict; className?: string }) {
  const w = TEST_CASES.find((c) => c.code === HERO_CASE)!;
  const r = analyzeUmkm(w);
  const u = t.umkm;
  const d = u.decisions;
  const v = verdicts(r, u);
  const c = t.home.panel.counts;
  const label = t.home.panel.label(w.code);

  const decisions = [
    { title: d.accounting.title, verdict: v.accounting, count: c.accounting(r.decisions.accounting.length) },
    { title: d.legal.title, verdict: v.legal, count: r.decisions.legal.length ? c.legal(r.decisions.legal.length) : "" },
    { title: d.management.title, verdict: v.management, count: c.management(r.decisions.management.length) },
  ];

  return (
    <div role="group" aria-label={`${t.tools.umkm}, ${label}`} className={`overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_8px_24px_rgba(25,28,53,0.06)] ${className}`}>
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-5">
        <p className="text-[0.9375rem]">
          <span className="font-medium text-ink">{t.tools.umkm}</span>
          <span className="text-muted"> · {label}</span>
        </p>
        <Link href={`/${lang}/umkm`} className="group hidden min-h-10 items-center gap-1.5 text-sm text-accent hover:text-accent-strong sm:inline-flex">
          {t.home.panel.open}
          <Arrow />
        </Link>
      </div>

      <div className="grid md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        <div className="border-line p-5 md:border-r">
          <p className="text-sm text-ink-2">{u.statusTitle}</p>
          <p className="mt-3 text-5xl font-medium leading-none tracking-[-0.02em]">
            <span className="ledger-total">{u.zones[r.status]}</span>
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-2">
            <StatusIcon tone={zoneTone(r.status)} />
            {u.statusNote(r.berisiko, r.waspada)}
          </p>
          <dl className="mt-5 border-t border-line">
            {r.indicators.map((i) => (
              <div key={i.key} className="flex h-10 items-center justify-between gap-3 border-b border-line text-sm last:border-b-0">
                <dt className="flex items-center gap-2 text-ink-2">
                  <StatusIcon tone={zoneTone(i.zone)} />
                  {u.indicators[i.key].name}
                </dt>
                <dd className="tabular font-medium text-ink">{fmtShare(i.value)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ol className="divide-y divide-line border-t border-line md:border-t-0">
          {decisions.map((x, n) => (
            <li key={x.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 p-5">
              <span className="tabular pt-0.5 text-sm text-muted">{String(n + 1).padStart(2, "0")}</span>
              <div className="min-w-0">
                <p className="font-medium text-ink">{x.title}</p>
                <p className="mt-1 text-sm text-ink-2">{x.verdict}</p>
                {x.count && <p className="mt-2 text-xs text-muted">{x.count}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`m-arrow h-4 w-4 ${className}`} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}
