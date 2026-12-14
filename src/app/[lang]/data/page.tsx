import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader, StatusIcon } from "@/components/ui";
import { AccountingCaseRow, LegalCaseRow, ManagementCaseRow, ZoneMark, fmtShare, zoneTone } from "@/components/umkm";
import { ACCOUNTING_CASES, AI_TESTS, CHECKLIST, LEGAL_CASES, MANAGEMENT_CASES, RED_FLAGS, TEST_CASES } from "@/data/dataset";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { analyzeUmkm, INDICATORS, type FlagCode, type UmkmStatus } from "@/lib/umkm";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/data", t.meta.dataTitle, t.meta.dataDescription);
}

const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export default async function DataPage(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const u = t.umkm;
  const d = t.data;
  const caseLang = lang === "id" ? undefined : "id";
  const id = (s: string) => `${lang}-${s}`;

  const tests = TEST_CASES.map((w) => {
    const r = analyzeUmkm(w);
    return { w, r, ok: r.status === (w.label.toLowerCase() as UmkmStatus) };
  });
  const matched = tests.filter((x) => x.ok).length;

  const sections = [
    { key: "tests", title: d.tests.title },
    { key: "flags", title: d.flags.title },
    { key: "accounting", title: d.accounting.title },
    { key: "legal", title: d.legal.title },
    { key: "management", title: d.management.title },
    { key: "checklist", title: d.checklist.title },
    { key: "ai", title: d.aiTests.title },
    { key: "limits", title: d.limits.title },
    { key: "startup", title: d.startup.title },
  ];

  return (
    <div className="relative isolate">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[linear-gradient(180deg,#dcebff_0%,#eaf6ef_55%,var(--page)_100%)]" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-32 sm:px-8 sm:pt-40">
      <PageHeader id={`head-data-${lang}`} title={d.title} lead={d.lead} />
      {u.caseLang && <p className="-mt-4 mb-8 text-sm text-muted">{u.caseLang}</p>}

      <nav aria-label={d.toc} className="mb-14">
        <p className="text-sm font-semibold text-ink-2">{d.toc}</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {sections.map((s) => (
            <li key={s.key}>
              <a href={`#${id(s.key)}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-[0.9375rem] font-medium text-ink-2 shadow-[0_4px_12px_-10px_rgba(13,27,51,0.4)] transition-colors hover:border-accent/30 hover:bg-mgmt-soft hover:text-ink">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section id={id("tests")} title={d.tests.title} lead={d.tests.lead}>
        <p className="mb-4 flex items-center gap-2 text-sm text-ink-2">
          <StatusIcon tone={matched === tests.length ? "good" : "bad"} />
          {d.tests.matched(matched, tests.length)}
        </p>
        <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-card">
          {/* 15 columns that fit the page's 1214px at desktop widths: 10px cell sides and a source column that wraps from 11rem */}
          <table className="tabular w-full min-w-[72rem] text-left text-sm">
            <thead className="bg-surface-2 text-xs text-ink-2">
              <tr>
                <th scope="col" className="px-2.5 py-2.5 font-medium">{d.tests.code}</th>
                {(["pendapatan", "biaya"] as const).map((k) => (
                  <th key={k} scope="col" className="px-2.5 py-2.5 text-right font-medium">{u.fields[k]}</th>
                ))}
                <th scope="col" className="px-2.5 py-2.5 text-right font-medium">{u.laba}</th>
                {(["kas", "piutang", "utang"] as const).map((k) => (
                  <th key={k} scope="col" className="px-2.5 py-2.5 text-right font-medium">{u.fields[k]}</th>
                ))}
                {INDICATORS.map((k) => (
                  <th key={k} scope="col" className="px-2.5 py-2.5 font-medium">{u.indicators[k].formula}</th>
                ))}
                <th scope="col" className="px-2.5 py-2.5 font-medium">{d.tests.fivisor}</th>
                <th scope="col" className="px-2.5 py-2.5 font-medium">{d.tests.label}</th>
                <th scope="col" className="px-2.5 py-2.5 font-medium">{d.tests.match}</th>
                <th scope="col" className="min-w-[11rem] px-2.5 py-2.5 font-medium">{d.source}</th>
              </tr>
            </thead>
            <tbody>
              {tests.map(({ w, r, ok }) => (
                <tr key={w.code} className="border-t border-line align-top">
                  <th scope="row" className={`px-2.5 py-2.5 font-medium ${Number(w.code.slice(1)) > 20 ? "text-accent" : "text-ink"}`}>{w.code}</th>
                  <td className="px-2.5 py-2.5 text-right">{num.format(w.pendapatan)}</td>
                  <td className="px-2.5 py-2.5 text-right">{num.format(w.biaya)}</td>
                  <td className="px-2.5 py-2.5 text-right">{num.format(Math.round(r.laba * 100) / 100)}</td>
                  <td className="px-2.5 py-2.5 text-right">{num.format(w.kas)}</td>
                  <td className="px-2.5 py-2.5 text-right">{num.format(w.piutang)}</td>
                  <td className="px-2.5 py-2.5 text-right">{num.format(w.utang)}</td>
                  {r.indicators.map((i) => (
                    <td key={i.key} className="whitespace-nowrap px-2.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5" title={u.zones[i.zone]}>
                        <StatusIcon tone={zoneTone(i.zone)} size={8} />
                        {fmtShare(i.value)}
                      </span>
                    </td>
                  ))}
                  <td className="px-2.5 py-2.5">
                    <ZoneMark zone={r.status} t={u} />
                  </td>
                  <td className="px-2.5 py-2.5 text-ink-2">{u.zones[w.label.toLowerCase() as UmkmStatus]}</td>
                  <td className={`px-2.5 py-2.5 ${ok ? "text-good-ink" : "text-critical-ink"}`}>{ok ? d.tests.yes : d.tests.no}</td>
                  <td className="px-2.5 py-2.5 font-sans text-xs leading-relaxed text-ink-2">
                    <span className="text-muted">{w.source}</span> <span lang={caseLang}>{w.note}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">{d.sources}</p>
      </Section>

      <Section id={id("flags")} title={d.flags.title}>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-surface px-5 shadow-card sm:px-7">
          {RED_FLAGS.map((f) => (
            <li key={f.code} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[4rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <span className="tabular h-fit w-fit rounded-md bg-critical-soft px-1.5 py-0.5 text-xs font-semibold text-critical-ink">{f.code}</span>
              <div>
                <p className="font-medium">{u.flags[f.code as FlagCode].name}</p>
                <p className="mt-0.5 text-sm text-ink-2">{u.flags[f.code as FlagCode].note}</p>
              </div>
              <p className="text-sm text-ink-2">
                <span className="block text-xs text-muted">{d.flags.trigger}</span>
                <span lang={caseLang}>{f.trigger}</span>
              </p>
              <p className="tabular text-sm text-ink-2">
                <span className="block font-sans text-xs text-muted">{d.flags.related}</span>
                {f.related.join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id={id("accounting")} title={d.accounting.title}>
        <div className="rounded-3xl border border-line bg-surface px-4 shadow-card sm:px-6" data-tone="acc">
          {ACCOUNTING_CASES.map((c) => (
            <AccountingCaseRow key={c.code} c={c} lang={lang} t={u} extra={{ standard: d.standard }} />
          ))}
        </div>
      </Section>

      <Section id={id("legal")} title={d.legal.title}>
        <ul className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-2">
          {(["R", "S", "V"] as const).map((v) => (
            <li key={v} className="flex items-center gap-2">
              <StatusIcon tone={v === "R" ? "good" : v === "V" ? "warn" : "neutral"} size={8} />
              {v} · {u.verification[v]}
            </li>
          ))}
        </ul>
        <div className="rounded-3xl border border-line bg-surface px-4 shadow-card sm:px-6" data-tone="law">
          {LEGAL_CASES.map((c) => (
            <LegalCaseRow key={c.code} c={c} lang={lang} t={u} />
          ))}
        </div>
      </Section>

      <Section id={id("management")} title={d.management.title} lead={u.decisions.management.draft}>
        <div className="rounded-3xl border border-line bg-surface px-4 shadow-card sm:px-6" data-tone="mgmt">
          {MANAGEMENT_CASES.map((c) => (
            <ManagementCaseRow key={c.code} c={c} lang={lang} t={u} />
          ))}
        </div>
      </Section>

      <Section id={id("checklist")} title={d.checklist.title} lead={d.checklist.lead}>
        <div className="grid gap-4 md:grid-cols-3">
          {(["Akuntansi", "Hukum", "Manajemen (draf)"] as const).map((m, n) => (
            <div key={m} className="rounded-3xl border border-line bg-surface p-6 shadow-card" data-tone={(["acc", "law", "mgmt"] as const)[n]}>
              <h3 className="flex items-center gap-2.5 font-semibold">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--tone)]" aria-hidden="true" />
                {d.modules[m]}
              </h3>
              <ol className="mt-4 space-y-2" lang={caseLang}>
                {CHECKLIST.filter((c) => c.module === m).map((c, i) => (
                  <li key={c.question} className="grid grid-cols-[1.5rem_minmax(0,1fr)] text-sm text-ink-2">
                    <span className="tabular font-semibold text-[var(--tone-ink)]">{i + 1}</span>
                    {c.question}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      <Section id={id("ai")} title={d.aiTests.title}>
        <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-card">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="bg-surface-2 text-xs text-ink-2">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.aiTests.case}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.aiTests.expected}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.aiTests.result}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.aiTests.note}</th>
              </tr>
            </thead>
            <tbody lang={caseLang}>
              {AI_TESTS.map((a) => (
                <tr key={a.case} className="border-t border-line align-top">
                  <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-medium">{a.case}</th>
                  <td className="px-3 py-2.5 text-ink-2">{a.expected}</td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className="inline-flex items-center gap-1.5">
                      <StatusIcon tone={a.result === "Cocok" ? "good" : "neutral"} size={8} />
                      {a.result}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-ink-2">{a.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id={id("limits")} title={d.limits.title}>
        <ul className="max-w-3xl divide-y divide-line rounded-3xl border border-line bg-surface px-6 shadow-card">
          {d.limits.items.map((x) => (
            <li key={x} className="flex gap-3 py-3.5 text-ink-2">
              <span className="mt-1.5">
                <StatusIcon tone="warn" size={8} />
              </span>
              {x}
            </li>
          ))}
        </ul>
      </Section>

      <Section id={id("startup")} title={d.startup.title}>
        <p className="flex max-w-3xl items-center gap-3 rounded-3xl border border-dashed border-rule bg-surface/60 px-6 py-5 text-ink-2">
          <StatusIcon tone="neutral" />
          {d.startup.text}
        </p>
      </Section>
      </div>
    </div>
  );
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 py-12">
      <h2 id={`${id}-title`} className="text-balance text-[1.9rem] font-medium leading-[1.12] tracking-[-0.02em] sm:text-[2.5rem]">
        {title}
      </h2>
      {lead && <p className="mt-3 max-w-3xl text-ink-2">{lead}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}
