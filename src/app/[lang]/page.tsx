import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Arrow, ProductWindow } from "@/components/ProductWindow";
import { TempleArt } from "@/components/illustrations";
import { EnterOnce } from "@/components/motion";
import type { Dict } from "@/i18n/dictionaries";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { fmtNumber } from "@/lib/format";
import { benfordFirstDigit, generateSampleCsv, type BenfordResult } from "@/lib/fraud";

/** Citations stay in their original language; what each one is used for is translated (home.refUsed, same order). */
const REFERENCES = [
  "Benford, F. (1938). The law of anomalous numbers. Proceedings of the American Philosophical Society, 78(4), 551–572.",
  "Nigrini, M. J. (2012). Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection. Wiley.",
  "Iglewicz, B., & Hoaglin, D. C. (1993). How to Detect and Handle Outliers. ASQC Quality Press.",
  "Association of Certified Fraud Examiners (2024). Occupational Fraud 2024: A Report to the Nations.",
  "Beneish, M. D. (1999). The detection of earnings manipulation. Financial Analysts Journal, 55(5), 24–36.",
  "Altman, E. I. (1968). Financial ratios, discriminant analysis and the prediction of corporate bankruptcy. The Journal of Finance, 23(4), 589–609.",
  "Altman, E. I., & Hotchkiss, E. (2006). Corporate Financial Distress and Bankruptcy (3rd ed.). Wiley.",
  "Sacks, D. (2020). The Burn Multiple. Craft Ventures.",
  "Feld, B. (2015). The Rule of 40% for a Healthy SaaS Company. Feld Thoughts.",
];

const DEMOS = ["startup", "fraud", "statements"] as const;

/** The first-digit test on the Transaction Scan's own example ledger (the amount is the third column). */
function sampleBenford(): BenfordResult {
  const amounts = generateSampleCsv()
    .split("\n")
    .slice(1)
    .map((line) => {
      const cells = line.split(",");
      return Number(cells[cells.length - 2]);
    });
  return benfordFirstDigit(amounts);
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "", undefined, t.meta.siteDescription);
}

export default async function Home(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const h = t.home;
  const benford = sampleBenford();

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
                href={`/${lang}/startup`}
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

      {/* About */}
      <section id={t.anchors.about} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
            <SectionTitle>{h.aboutTitle}</SectionTitle>
            <p className="text-lg leading-relaxed text-ink-2">{h.aboutText}</p>
          </div>
          <div className="mt-14 grid border-t border-line md:grid-cols-3">
            {h.pillars.map((p, i) => (
              <div key={p.title} className={`py-8 md:px-8 md:first:pl-0 md:last:pr-0 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : ""}`}>
                <h3 className="text-lg font-medium">{p.title}</h3>
                <p className="mt-2 text-ink-2">{p.text}</p>
                <p className="mt-4 text-sm text-muted">{p.methods}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benford: the page's second moment, the example ledger against the curve */}
      <section className="border-t border-line bg-surface-2/50" aria-labelledby={`benford-${lang}`}>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <SectionTitle id={`benford-${lang}`}>{h.statement}</SectionTitle>
            <p className="mt-6 text-lg leading-relaxed text-ink-2">{h.statementText}</p>
            <Link href={`/${lang}/fraud`} className="group mt-8 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent hover:text-accent-strong">
              {h.benford.open}
              <Arrow />
            </Link>
          </div>
          <BenfordFigure result={benford} t={h.benford} />
        </div>
      </section>

      {/* How it works */}
      <section id={t.anchors.how} className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <SectionTitle>{h.howTitle}</SectionTitle>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {h.steps.map((s, i) => (
              <li key={s.title} className="border-t border-ink/80 pt-5">
                <span className="tabular text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-medium">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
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
            {REFERENCES.map((cite, i) => (
              <li key={cite} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 border-t border-line py-4">
                <span className="tabular text-sm leading-6 text-muted">{i + 1}</span>
                <div className="min-w-0 break-words">
                  <p className="leading-6">{cite}</p>
                  <p className="mt-1 text-sm text-muted">
                    {h.usedIn} {h.refUsed[i]}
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

/**
 * Observed first digits of the example ledger as neutral bars, Benford's expected share as one ink
 * line; the digit that strays furthest above the curve carries the accent.
 */
function BenfordFigure({ result, t }: { result: BenfordResult; t: Dict["home"]["benford"] }) {
  const W = 560;
  const H = 300;
  const L = 40;
  const B = 28;
  const T = 16;
  const top = 0.35;
  const bw = (W - L) / 9;
  const y = (v: number) => T + (1 - v / top) * (H - B - T);
  const x = (i: number) => L + i * bw + bw / 2;
  const lead = result.digits.reduce((a, d) => (d.observed / d.expected > a.observed / a.expected ? d : a));
  const curve = result.digits.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.expected).toFixed(1)}`).join(" ");

  return (
    <figure className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <figcaption className="font-medium">{t.title}</figcaption>
        <div className="flex gap-5 text-sm text-ink-2">
          <span className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[2px] bg-[var(--axis)] opacity-60" aria-hidden="true" />
            {t.observed}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-px w-4 bg-ink" aria-hidden="true" />
            {t.expected}
          </span>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-5 h-auto w-full" role="img" aria-label={result.digits.map((d) => `${d.digit}: ${(d.observed * 100).toFixed(1)}% / ${(d.expected * 100).toFixed(1)}%`).join(", ")}>
        {[0, 0.1, 0.2, 0.3].map((v) => (
          <g key={v}>
            <line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke="var(--grid)" />
            <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
              {v * 100}%
            </text>
          </g>
        ))}
        {result.digits.map((d, i) => {
          const isLead = d.digit === lead.digit;
          return (
            <g key={d.digit}>
              <rect
                x={x(i) - bw * 0.3}
                y={y(d.observed)}
                width={bw * 0.6}
                height={y(0) - y(d.observed)}
                rx={2}
                fill={isLead ? "var(--accent)" : "var(--axis)"}
                opacity={isLead ? 1 : 0.45}
              />
              {isLead && (
                <text x={x(i)} y={y(d.observed) - 8} textAnchor="middle" fontSize="12" fontWeight={500} fill="var(--accent)">
                  {(d.observed * 100).toFixed(1)}%
                </text>
              )}
              <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill={isLead ? "var(--ink)" : "var(--muted)"}>
                {d.digit}
              </text>
            </g>
          );
        })}
        <path d={curve} fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeLinejoin="round" />
        {result.digits.map((d, i) => (
          <circle key={d.digit} cx={x(i)} cy={y(d.expected)} r={2.5} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.5} />
        ))}
      </svg>
      <p className="mt-4 text-sm text-ink-2">{t.note(fmtNumber(result.n, 0))}</p>
    </figure>
  );
}
