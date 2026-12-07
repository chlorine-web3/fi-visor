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
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      <PageHeader title={d.title} lead={d.lead} />
      {u.caseLang && <p className="-mt-4 mb-8 text-sm text-muted">{u.caseLang}</p>}

      <nav aria-label={d.toc} className="mb-14 border-t border-line pt-4">
        <p className="text-sm text-muted">{d.toc}</p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {sections.map((s) => (
            <li key={s.key}>
              <a href={`#${id(s.key)}`} className="inline-flex min-h-10 items-center text-[0.9375rem] text-ink-2 underline-offset-4 hover:text-ink hover:underline">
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
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="tabular w-full min-w-[72rem] text-left text-sm">
            <thead className="bg-surface-2 text-xs text-ink-2">
              <tr>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.tests.code}</th>
                {(["pendapatan", "biaya"] as const).map((k) => (
                  <th key={k} scope="col" className="px-3 py-2.5 text-right font-medium">{u.fields[k]}</th>
                ))}
                <th scope="col" className="px-3 py-2.5 text-right font-medium">{u.laba}</th>
                {(["kas", "piutang", "utang"] as const).map((k) => (
                  <th key={k} scope="col" className="px-3 py-2.5 text-right font-medium">{u.fields[k]}</th>
                ))}
                {INDICATORS.map((k) => (
                  <th key={k} scope="col" className="px-3 py-2.5 font-medium">{u.indicators[k].formula}</th>
                ))}
                <th scope="col" className="px-3 py-2.5 font-medium">{d.tests.fivisor}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.tests.label}</th>
                <th scope="col" className="px-3 py-2.5 font-medium">{d.tests.match}</th>
                <th scope="col" className="min-w-[16rem] px-3 py-2.5 font-medium">{d.source}</th>
              </tr>
            </thead>
            <tbody>
              {tests.map(({ w, r, ok }) => (
                <tr key={w.code} className="border-t border-line align-top">
                  <th scope="row" className={`px-3 py-2.5 font-medium ${Number(w.code.slice(1)) > 20 ? "text-accent" : "text-ink"}`}>{w.code}</th>
                  <td className="px-3 py-2.5 text-right">{num.format(w.pendapatan)}</td>
                  <td className="px-3 py-2.5 text-right">{num.format(w.biaya)}</td>
                  <td className="px-3 py-2.5 text-right">{num.format(Math.round(r.laba * 100) / 100)}</td>
                  <td className="px-3 py-2.5 text-right">{num.format(w.kas)}</td>
                  <td className="px-3 py-2.5 text-right">{num.format(w.piutang)}</td>
                  <td className="px-3 py-2.5 text-right">{num.format(w.utang)}</td>
                  {r.indicators.map((i) => (
                    <td key={i.key} className="whitespace-nowrap px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5" title={u.zones[i.zone]}>
                        <StatusIcon tone={zoneTone(i.zone)} size={8} />
                        {fmtShare(i.value)}
                      </span>
                    </td>
                  ))}
                  <td className="px-3 py-2.5">
                    <ZoneMark zone={r.status} t={u} />
                  </td>
                  <td className="px-3 py-2.5 text-ink-2">{u.zones[w.label.toLowerCase() as UmkmStatus]}</td>
                  <td className={`px-3 py-2.5 ${ok ? "text-good-ink" : "text-critical-ink"}`}>{ok ? d.tests.yes : d.tests.no}</td>
                  <td className="px-3 py-2.5 font-sans text-xs leading-relaxed text-ink-2">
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
        <ul className="border-t border-line">
          {RED_FLAGS.map((f) => (
            <li key={f.code} className="grid gap-x-6 gap-y-1 border-b border-line py-4 md:grid-cols-[4rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
              <span className="tabular text-sm text-muted">{f.code}</span>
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
        <div className="rounded-xl border border-line bg-surface px-4 sm:px-5">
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
        <div className="rounded-xl border border-line bg-surface px-4 sm:px-5">
          {LEGAL_CASES.map((c) => (
            <LegalCaseRow key={c.code} c={c} lang={lang} t={u} />
          ))}
        </div>
      </Section>

      <Section id={id("management")} title={d.management.title} lead={u.decisions.management.draft}>
        <div className="rounded-xl border border-line bg-surface px-4 sm:px-5">
          {MANAGEMENT_CASES.map((c) => (
            <ManagementCaseRow key={c.code} c={c} lang={lang} t={u} />
          ))}
        </div>
      </Section>

      <Section id={id("checklist")} title={d.checklist.title} lead={d.checklist.lead}>
        <div className="grid gap-8 md:grid-cols-3">
          {(["Akuntansi", "Hukum", "Manajemen (draf)"] as const).map((m) => (
            <div key={m}>
              <h3 className="border-b border-ink/80 pb-2 font-medium">{d.modules[m]}</h3>
              <ol className="mt-2 space-y-2" lang={caseLang}>
                {CHECKLIST.filter((c) => c.module === m).map((c, i) => (
                  <li key={c.question} className="grid grid-cols-[1.5rem_minmax(0,1fr)] text-sm text-ink-2">
                    <span className="tabular text-muted">{i + 1}</span>
                    {c.question}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      <Section id={id("ai")} title={d.aiTests.title}>
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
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
        <ul className="max-w-3xl border-t border-line">
          {d.limits.items.map((x) => (
            <li key={x} className="flex gap-3 border-b border-line py-3 text-ink-2">
              <span className="mt-1.5">
                <StatusIcon tone="warn" size={8} />
              </span>
              {x}
            </li>
          ))}
        </ul>
      </Section>

      <Section id={id("startup")} title={d.startup.title}>
        <p className="flex max-w-3xl items-center gap-3 rounded-xl border border-dashed border-line px-5 py-4 text-ink-2">
          <StatusIcon tone="neutral" />
          {d.startup.text}
        </p>
      </Section>
    </div>
  );
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-line py-12 first-of-type:border-t-0">
      <h2 id={`${id}-title`} className="text-balance font-serif text-[2rem] font-medium leading-[1.1] sm:text-[2.5rem]">
        {title}
      </h2>
      {lead && <p className="mt-3 max-w-3xl text-ink-2">{lead}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}
