import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { Arrow, HeroPanel } from "@/components/HeroPanel";
import { Medallion, TempleArt, VIGNETTES } from "@/components/illustrations";
import { EnterOnce, LettersAssemble } from "@/components/motion";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";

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

const NUMERALS = ["I", "II", "III"];
const DEMOS = ["startup", "fraud", "statements"] as const;

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "", undefined, t.meta.siteDescription);
}

export default async function Home(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const h = t.home;
  return (
    <>
      {/* Hero */}
      <section
        id={`hero-${lang}`}
        data-enter=""
        className="hero-sky relative isolate overflow-hidden border-b border-rule"
        aria-labelledby={`hero-title-${lang}`}
      >
        <EnterOnce target={`hero-${lang}`} />
        <div className="halftone pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
        <Mountains />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-14 sm:px-8 sm:pt-20 lg:min-h-[max(28rem,calc(100svh-84px))] lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-10 lg:pt-0">
          <div className="max-w-2xl self-center lg:py-10">
            <h1 id={`hero-title-${lang}`} className="font-display font-semibold text-ink">
              <span className="e-mask text-[clamp(3.6rem,10vw,8.25rem)] leading-[0.95] tracking-wide lg:text-[clamp(4.5rem,min(10vw,16svh),8.25rem)]">
                <span className="e-line">FIVISOR</span>
              </span>
              <span className="e-mask mt-4 text-[clamp(1.55rem,3.2vw,2.6rem)] font-medium leading-tight lg:mt-[min(1rem,2svh)] lg:text-[clamp(1.6rem,min(3.2vw,5.4svh),2.6rem)]">
                <span className="e-line" style={{ "--d": "80ms" } as CSSProperties}>
                  {h.tagline}
                </span>
              </span>
            </h1>
            <p className="e-up mt-6 max-w-xl text-xl leading-relaxed text-ink sm:text-[1.4rem] lg:mt-[min(1.5rem,3svh)] lg:text-[clamp(1.15rem,3svh,1.4rem)]" style={{ "--d": "420ms" } as CSSProperties}>
              {h.lead}
            </p>
            <div className="mt-9 grid gap-3 min-[420px]:flex min-[420px]:flex-wrap lg:mt-[min(2.25rem,4.5svh)]">
              <Link
                href={`#${t.anchors.demo}`}
                className="btn-step e-up group inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-ink px-6 font-display text-lg font-semibold tracking-wide text-cream shadow-sm hover:bg-accent"
                style={{ "--d": "480ms" } as CSSProperties}
              >
                {h.ctaDemo}
                <Arrow />
              </Link>
              <Link
                href={`#${t.anchors.how}`}
                className="btn-step e-up inline-flex min-h-12 items-center justify-center rounded-md border-2 border-ink bg-page/40 px-6 font-display text-lg font-semibold tracking-wide text-ink hover:bg-ink hover:text-cream"
                style={{ "--d": "540ms" } as CSSProperties}
              >
                {h.ctaHow}
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[420px] self-end lg:max-w-none">
            <TempleArt
              id={`temple-${lang}`}
              className="e-settle block h-auto w-full drop-shadow-[0_12px_24px_rgba(26,33,96,0.25)] lg:ml-auto lg:max-w-[calc((100svh-7.5rem)*0.915)]"
            />
            <HeroPanel
              lang={lang}
              t={t}
              className="e-settle relative z-10 -mt-28 mb-8 sm:mx-6 lg:absolute lg:bottom-[clamp(2rem,9svh,5rem)] lg:left-0 lg:m-0 lg:w-[19rem] xl:-left-28"
            />
          </div>
        </div>
      </section>
      <div className="meander h-3.5 bg-cream" aria-hidden="true" />

      {/* About */}
      <section id={t.anchors.about} className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <SectionHeading eyebrow={t.nav.about} title={h.aboutTitle} />
        <p className="max-w-3xl text-xl leading-relaxed text-ink-2">{h.aboutText}</p>
        <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:mt-12 md:grid-cols-3">
          {h.pillars.map((p, i) => (
            <div key={p.title} className="bg-surface p-6 sm:p-7">
              <Medallion kind={DEMOS[i]} className="mb-4 h-14 w-14" />
              <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-ink-2">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Statement: the page's one scroll moment (letters-assemble) */}
      <section className="statement-band relative isolate overflow-x-clip bg-ink text-cream" aria-labelledby={`statement-${lang}`}>
        <div className="halftone-light pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto flex min-h-[70svh] max-w-7xl flex-col justify-center px-4 py-24 sm:px-8 sm:py-32">
          <div className="flex items-end justify-between gap-10">
            <LettersAssemble id={`statement-${lang}`} text={h.statement} className="max-w-[14ch] text-gold" />
            <BenfordMark className="mb-4 hidden w-72 shrink-0 lg:block xl:w-80" />
          </div>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-xl leading-relaxed text-cream/85 sm:text-2xl">{h.statementText}</p>
            <div className="meander-light h-3.5 w-full sm:w-64" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id={t.anchors.how} className="border-y border-rule bg-cream/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
          <SectionHeading eyebrow={t.nav.how} title={h.howTitle} />
          <ol className="grid gap-10 md:grid-cols-3">
            {h.steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="flex items-center gap-4 font-display text-5xl font-semibold text-accent" aria-hidden="true">
                  {NUMERALS[i]}
                  <span className="h-px flex-1 bg-rule/60" />
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Demo */}
      <section id={t.anchors.demo} className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
        <SectionHeading eyebrow={t.nav.demo} title={h.demoTitle} />
        <p className="-mt-4 mb-10 max-w-3xl text-lg text-ink-2">{h.demoLead}</p>
        <div className="grid gap-5 sm:gap-6 md:grid-cols-3">
          {DEMOS.map((d) => {
            const Art = VIGNETTES[d];
            return (
              <Link
                key={d}
                href={`/${lang}/${d}`}
                className="vg-card group flex flex-col overflow-hidden rounded-lg border border-rule bg-surface shadow-sm transition-[transform,border-color,box-shadow] duration-[180ms] ease-out hover:border-accent hover:shadow-[0_12px_24px_-8px_rgba(26,33,96,0.18)] motion-safe:hover:-translate-y-0.5"
              >
                <div className="border-b border-rule/60">
                  <Art id={`vig-${d}-${lang}`} />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-display text-2xl font-semibold group-hover:text-accent">{t.tools[d]}</h3>
                  <p className="mt-2 flex-1 text-ink-2">{h.demos[d]}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-display text-lg font-semibold text-accent">
                    <span className="link-draw">{h.openDemo}</span>
                    <Arrow />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* References */}
      <section id={t.anchors.references} className="border-t border-rule bg-cream/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20">
          <SectionHeading eyebrow={t.nav.references} title={h.refTitle} />
          <ol className="max-w-4xl space-y-4">
            {REFERENCES.map((cite, i) => (
              <li key={cite} className="flex gap-3 sm:gap-4">
                <span className="tabular w-6 shrink-0 text-right font-display text-lg font-semibold text-accent">{i + 1}.</span>
                <div className="min-w-0 break-words">
                  <p>{cite}</p>
                  <p className="text-sm text-ink-2">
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

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-8">
      <p className="flex items-center gap-3 font-display text-base font-semibold uppercase tracking-[0.2em] text-accent sm:text-lg">
        <span className="h-px w-8 bg-accent" aria-hidden="true" />
        {eyebrow}
      </p>
      <h2 className="mt-1 text-balance font-display text-[2.1rem] font-semibold leading-tight sm:text-5xl">{title}</h2>
    </div>
  );
}

/** Benford's first-digit curve drawn as an engraved gold bar chart: the "trail" the statement speaks of. */
function BenfordMark({ className = "" }: { className?: string }) {
  const p = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
  return (
    <svg viewBox="0 0 280 200" className={className} aria-hidden="true">
      <line x1="4" x2="276" y1="170" y2="170" stroke="#fce79a" strokeOpacity="0.6" />
      {p.map((v, i) => {
        const h = v * 5;
        const x = 10 + i * 30;
        return (
          <g key={i}>
            <rect x={x} y={170 - h} width="20" height={h} fill="#fce79a" fillOpacity={i === 0 ? 0.9 : 0.16} stroke="#fce79a" strokeOpacity="0.75" />
            <text x={x + 10} y="192" textAnchor="middle" fill="#fce79a" fillOpacity="0.75" fontSize="15" fontFamily="var(--font-heading), serif">
              {i + 1}
            </text>
          </g>
        );
      })}
      <path
        d={p.map((v, i) => `${i ? "L" : "M"}${20 + i * 30},${170 - v * 5 - 10}`).join(" ")}
        fill="none"
        stroke="#fce79a"
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
    </svg>
  );
}

/** Distant blue mountain range along the bottom of the hero, as in the print artwork. */
function Mountains() {
  return (
    <svg
      className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 w-full sm:h-32"
      viewBox="0 0 1600 160"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 104 L70 92 L130 70 L175 84 L240 58 L300 80 L360 72 L430 88 L500 66 L560 50 L610 70 L680 78 L760 62 L820 74 L900 56 L960 68 L1030 84 L1100 70 L1170 82 L1240 76 L1310 96 L1400 88 L1480 98 L1600 92 V160 H0Z"
        fill="#8592c6"
        opacity="0.55"
      />
      <path
        d="M0 128 L90 118 L170 106 L240 116 L330 102 L420 114 L520 108 L610 122 L720 112 L820 120 L930 108 L1040 118 L1150 112 L1260 124 L1380 116 L1480 124 L1600 118 V160 H0Z"
        fill="#5a70c8"
        opacity="0.85"
      />
    </svg>
  );
}
