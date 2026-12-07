import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Arrow, ProductWindow } from "@/components/ProductWindow";
import { TempleArt } from "@/components/illustrations";
import { EnterOnce } from "@/components/motion";
import { StatusIcon } from "@/components/ui";
import { zoneTone } from "@/components/umkm";
import { ACCOUNTING_CASES, LEGAL_CASES, MANAGEMENT_CASES, RED_FLAGS, TEST_CASES } from "@/data/dataset";
import type { Dict } from "@/i18n/dictionaries";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { analyzeUmkm, INDICATORS, type UmkmStatus } from "@/lib/umkm";

/**
 * Citations stay in their original language; what each one is used for is translated (home.refUsed, same order).
 * `verify` marks sources the group's dataset labels as needing human verification (V).
 */
const REFERENCES: { cite: string; verify?: boolean }[] = [
  { cite: "Peraturan Pemerintah Nomor 50 Tahun 2022 tentang Tata Cara Pelaksanaan Hak dan Pemenuhan Kewajiban Perpajakan." },
  { cite: "Undang-Undang Nomor 1 Tahun 2023 tentang Kitab Undang-Undang Hukum Pidana." },
  { cite: "Undang-Undang Nomor 20 Tahun 2008 tentang Usaha Mikro, Kecil, dan Menengah." },
  { cite: "Undang-Undang Nomor 8 Tahun 1999 tentang Perlindungan Konsumen." },
  { cite: "Undang-Undang Nomor 6 Tahun 1983 tentang Ketentuan Umum dan Tata Cara Perpajakan, sebagaimana telah diubah.", verify: true },
  { cite: "Peraturan Pemerintah Nomor 55 Tahun 2022, sebagaimana diubah dengan Peraturan Pemerintah Nomor 20 Tahun 2026.", verify: true },
  { cite: "Kitab Undang-Undang Hukum Perdata (Burgerlijk Wetboek).", verify: true },
  { cite: "Undang-Undang Nomor 40 Tahun 2007 tentang Perseroan Terbatas." },
  { cite: "Undang-Undang Nomor 1 Tahun 2024 tentang Perubahan Kedua atas Undang-Undang Nomor 11 Tahun 2008 tentang Informasi dan Transaksi Elektronik." },
  { cite: "Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi." },
  { cite: "Peraturan Pemerintah Nomor 28 Tahun 2025 tentang Penyelenggaraan Perizinan Berusaha Berbasis Risiko.", verify: true },
  { cite: "Ikatan Akuntan Indonesia. SAK EMKM; PSAK 2, 14, 16, 71 dan 72." },
  { cite: "Benford, F. (1938). The law of anomalous numbers. Proceedings of the American Philosophical Society, 78(4), 551–572." },
  { cite: "Nigrini, M. J. (2012). Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection. Wiley." },
  { cite: "Iglewicz, B., & Hoaglin, D. C. (1993). How to Detect and Handle Outliers. ASQC Quality Press." },
  { cite: "Association of Certified Fraud Examiners (2024). Occupational Fraud 2024: A Report to the Nations." },
  { cite: "Beneish, M. D. (1999). The detection of earnings manipulation. Financial Analysts Journal, 55(5), 24–36." },
  { cite: "Altman, E. I. (1968). Financial ratios, discriminant analysis and the prediction of corporate bankruptcy. The Journal of Finance, 23(4), 589–609." },
  { cite: "Altman, E. I., & Hotchkiss, E. (2006). Corporate Financial Distress and Bankruptcy (3rd ed.). Wiley." },
  { cite: "Sacks, D. (2020). The Burn Multiple. Craft Ventures." },
  { cite: "Feld, B. (2015). The Rule of 40% for a Healthy SaaS Company. Feld Thoughts." },
];

const DEMOS = ["umkm", "startup", "fraud", "statements"] as const;
/** Revenue, costs, cash, receivables and debt. */
const FIELD_COUNT = 5;
const ZONES = ["sehat", "waspada", "berisiko"] as const;

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "", undefined, t.meta.siteDescription);
}

export default async function Home(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const h = t.home;
  const a = h.about;
  const facts = [
    { value: String(FIELD_COUNT), label: a.facts.inputs },
    { value: String(RED_FLAGS.length), label: a.facts.flags },
    { value: String(ACCOUNTING_CASES.length + LEGAL_CASES.length + MANAGEMENT_CASES.length), label: a.facts.cases },
  ];

  return (
    <>
      {/* Hero: the headline on calm paper, the engraved temple beside it, the product rising from the fold */}
      <section id={`hero-${lang}`} data-enter="" aria-labelledby={`hero-title-${lang}`} className="overflow-hidden">
        <EnterOnce target={`hero-${lang}`} />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-12 lg:pt-20 short:pt-8">
          <div className="max-w-xl">
            <h1
              id={`hero-title-${lang}`}
              className="e-up text-balance font-serif text-[2.75rem] font-medium leading-[1.04] tracking-[-0.02em] sm:text-6xl lg:text-[clamp(3.25rem,min(4.8vw,10svh),4.5rem)]"
            >
              {h.headline}
            </h1>
            <p className="e-up mt-6 max-w-[36rem] text-lg leading-relaxed text-ink-2 sm:text-xl short:mt-4" style={delay(60)}>
              {h.lead}
            </p>
            <div className="e-up mt-10 flex flex-col gap-3 min-[420px]:flex-row short:mt-7" style={delay(120)}>
              <Link
                href={`/${lang}/umkm`}
                className="btn-step group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-base font-medium text-accent-ink hover:bg-accent-strong"
              >
                {h.ctaDemo}
                <Arrow />
              </Link>
              <Link
                href={`#${t.anchors.how}`}
                className="btn-step inline-flex h-12 items-center justify-center rounded-lg border border-line bg-surface px-5 text-base font-medium text-ink hover:bg-surface-2"
              >
                {h.ctaHow}
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[22rem] sm:max-w-[26rem] lg:mx-0 lg:max-w-none lg:self-end">
            <TempleArt id={`temple-${lang}`} className="ml-auto block h-auto w-full lg:max-w-[calc((100svh-12rem)*0.915)]" />
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-8 lg:pt-0">
          <ProductWindow lang={lang} t={t} />
        </div>
      </section>

      {/* About: what Fivisor is, why three disciplines, who made it and who it is for */}
      <section id={t.anchors.about} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <SectionTitle>{a.title}</SectionTitle>
              <p className="mt-6 text-xl leading-relaxed text-ink">{a.lead}</p>
            </div>
            <div className="space-y-5 text-lg leading-relaxed text-ink-2 lg:pt-3">
              <p>{a.why}</p>
              <p>{a.team}</p>
            </div>
          </div>

          <dl className="mt-16 grid border-t border-line sm:grid-cols-3">
            {facts.map((f, i) => (
              <div key={f.label} className={`flex flex-col py-6 sm:px-8 sm:first:pl-0 ${i > 0 ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}>
                <dt className="text-ink-2">{f.label}</dt>
                <dd className="tabular order-first mb-2 text-5xl font-medium leading-none tracking-[-0.02em] text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
            <div>
              <h3 className="text-lg font-medium">{a.audienceTitle}</h3>
              <ul className="mt-4 grid gap-6 border-t border-line pt-6 md:grid-cols-3">
                {a.audience.map((x) => (
                  <li key={x.title}>
                    <p className="font-medium">{x.title}</p>
                    <p className="mt-1.5 text-ink-2">{x.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-medium">{a.rulesTitle}</h3>
              <ul className="mt-4 border-t border-line">
                {a.rules.map((x) => (
                  <li key={x} className="border-b border-line py-3 text-ink-2">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How it works: the three questions, in order */}
      <section id={t.anchors.how} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <SectionTitle>{h.howTitle}</SectionTitle>
            <p className="text-lg leading-relaxed text-ink-2 lg:pt-3">{h.howLead}</p>
          </div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            {h.steps.map((s, i) => (
              <li key={s.title} className="flex flex-col border-t border-ink/80 pt-5">
                <p className="flex items-baseline gap-3 text-sm text-muted">
                  <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </p>
                <h3 className="mt-4 text-balance font-serif text-[1.75rem] font-medium leading-[1.15]">{s.question}</h3>
                <p className="mb-5 mt-3 text-ink-2">{s.text}</p>
                <p className="mt-auto border-t border-line pt-4 text-sm text-ink-2">
                  <span className="font-medium text-ink">{h.outputLabel}:</span> {s.output}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The four indicators and their zones */}
      <section id={t.anchors.indicators} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <SectionTitle>{h.indicatorsTitle}</SectionTitle>
            <p className="text-lg leading-relaxed text-ink-2 lg:pt-3">{h.indicatorsText}</p>
          </div>
          <RulesTable t={t} />
          <p className="mt-8 max-w-3xl text-ink-2">{h.statusRule}</p>
        </div>
      </section>

      {/* The page's second moment: every test case of the group's dataset, recomputed */}
      <section className="border-t border-line bg-surface-2/50" aria-labelledby={`cases-${lang}`}>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <SectionTitle id={`cases-${lang}`}>{h.statement}</SectionTitle>
            <p className="mt-6 text-lg leading-relaxed text-ink-2">{h.statementText}</p>
            <Link href={`/${lang}/data`} className="group mt-8 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:text-accent-strong">
              {h.cases.open}
              <Arrow />
            </Link>
          </div>
          <CasesFigure t={t} />
        </div>
      </section>

      {/* Tools */}
      <section id={t.anchors.demo} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <SectionTitle>{h.demoTitle}</SectionTitle>
            <p className="text-lg leading-relaxed text-ink-2 lg:pt-3">{h.demoLead}</p>
          </div>
          <ul className="mt-12 border-t border-line">
            {DEMOS.map((d) => (
              <li key={d} className="border-b border-line">
                <Link
                  href={`/${lang}/${d}`}
                  className="group grid gap-2 py-6 transition-colors hover:bg-surface sm:-mx-4 sm:px-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_minmax(0,12rem)_1.5rem] md:items-baseline md:gap-8"
                >
                  <span className="text-lg font-medium text-ink">{t.tools[d]}</span>
                  <span className="text-ink-2">{h.demos[d]}</span>
                  <span className="text-sm text-muted">{h.inputs[d]}</span>
                  <span className="hidden text-accent md:block">
                    <Arrow className="h-5 w-5" />
                  </span>
                  <span className="sr-only">{h.openDemo}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* References */}
      <section id={t.anchors.references} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <SectionTitle>{h.refTitle}</SectionTitle>
          <ol className="mt-12 max-w-4xl">
            {REFERENCES.map((r, i) => (
              <li key={r.cite} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 border-t border-line py-4">
                <span className="tabular text-sm leading-6 text-muted">{i + 1}</span>
                <div className="min-w-0 break-words">
                  <p className="leading-6">{r.cite}</p>
                  <p className="mt-1 text-sm text-muted">
                    {h.usedIn} {h.refUsed[i]}
                    {r.verify && (
                      <span className="ml-2 inline-flex items-center gap-1.5 text-ink-2">
                        <StatusIcon tone="warn" size={8} />
                        {h.verify}
                      </span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ children, id }: { children: string; id?: string }) {
  return (
    <h2 id={id} className="text-balance font-serif text-[2.25rem] font-medium leading-[1.08] tracking-[-0.015em] sm:text-5xl">
      {children}
    </h2>
  );
}

/** The thresholds of the Aturan sheet: a table from md up, one block per indicator below it. */
function RulesTable({ t }: { t: Dict }) {
  const u = t.umkm;
  return (
    <div className="mt-14 border-t border-line">
      <div className="hidden grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] gap-8 border-b border-line py-3 text-sm text-ink-2 md:grid">
        <span>{t.home.indicatorCol}</span>
        {ZONES.map((z) => (
          <span key={z} className="flex items-center gap-2">
            <StatusIcon tone={zoneTone(z)} />
            {u.zones[z]}
          </span>
        ))}
      </div>
      {INDICATORS.map((k) => {
        const ind = u.indicators[k];
        return (
          <div key={k} className="grid gap-3 border-b border-line py-5 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] md:gap-8">
            <div>
              <h3 className="text-lg font-medium">{ind.name}</h3>
              <p className="mt-1 text-ink-2">{ind.means}</p>
              <p className="tabular mt-1 text-sm text-muted">{ind.formula}</p>
            </div>
            <dl className="contents">
              {ZONES.map((z) => (
                <div key={z} className="flex items-baseline gap-3 md:block">
                  <dt className="flex w-24 shrink-0 items-center gap-2 text-sm text-ink-2 md:sr-only">
                    <StatusIcon tone={zoneTone(z)} />
                    {u.zones[z]}
                  </dt>
                  <dd className="tabular text-ink">{ind[z]}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
    </div>
  );
}

/** All 30 test cases as a ledger of marks: Fivisor's status for each, checked against the dataset's label. */
function CasesFigure({ t }: { t: Dict }) {
  const u = t.umkm;
  const rows = TEST_CASES.map((w) => {
    const status = analyzeUmkm(w).status;
    return { code: w.code, status, ok: status === (w.label.toLowerCase() as UmkmStatus), edge: Number(w.code.slice(1)) > 20 };
  });
  const matched = rows.filter((r) => r.ok).length;

  return (
    <figure className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <figcaption className="font-medium">{t.home.cases.title}</figcaption>
        <p className="tabular text-4xl font-medium leading-none tracking-[-0.02em]">
          <span className="ledger-total">{matched}</span>
          <span className="text-lg font-normal text-muted"> / {rows.length}</span>
        </p>
      </div>
      <ul className="mt-6 grid grid-cols-3 gap-2 min-[420px]:grid-cols-5 sm:grid-cols-6">
        {rows.map((r) => (
          <li key={r.code} className={`rounded-lg border px-2.5 py-2 ${r.edge ? "border-accent/40" : "border-line"}`}>
            <span className={`tabular block text-sm ${r.edge ? "text-accent" : "text-ink"}`}>{r.code}</span>
            <span className="mt-1 flex items-center gap-1.5 text-xs text-ink-2">
              <StatusIcon tone={zoneTone(r.status)} size={8} />
              {u.zones[r.status]}
              {!r.ok && <span className="text-critical-ink">≠</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-2">
        {t.home.cases.matched(matched, rows.length)}. {t.home.cases.edge}
      </p>
    </figure>
  );
}
