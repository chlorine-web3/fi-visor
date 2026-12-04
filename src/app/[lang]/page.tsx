import type { Metadata } from "next";
import Link from "next/link";
import { Medallion, TempleArt, VIGNETTES } from "@/components/illustrations";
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
      <section className="hero-sky relative isolate overflow-hidden border-b border-rule" aria-labelledby={`hero-title-${lang}`}>
        <div className="halftone pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
        <Mountains />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-14 sm:px-8 sm:pt-20 lg:min-h-[720px] lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-10 lg:pt-0">
          <div className="max-w-2xl self-center lg:py-20">
            <h1 id={`hero-title-${lang}`} className="font-display text-[clamp(3.6rem,10vw,8.25rem)] font-semibold leading-[0.95] tracking-wide text-ink">
              FIVISOR
            </h1>
            <p className="mt-5 font-display text-[clamp(1.55rem,3.2vw,2.6rem)] font-medium leading-tight text-ink">
              {h.tagline}
            </p>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink sm:text-[1.4rem]">{h.lead}</p>
            <div className="mt-9 grid gap-3 min-[420px]:flex min-[420px]:flex-wrap">
              <Link
                href={`#${t.anchors.demo}`}
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-ink px-6 font-display text-lg font-semibold tracking-wide text-cream shadow-sm transition-colors hover:bg-accent"
              >
                {h.ctaDemo}
              </Link>
              <Link
                href={`#${t.anchors.how}`}
                className="inline-flex min-h-12 items-center justify-center rounded-md border-2 border-ink bg-page/40 px-6 font-display text-lg font-semibold tracking-wide text-ink transition-colors hover:bg-ink hover:text-cream"
              >
                {h.ctaHow}
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[420px] self-end lg:max-w-none">
            <TempleArt id={`temple-${lang}`} className="block h-auto w-full drop-shadow-[0_12px_24px_rgba(26,33,96,0.25)]" />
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
                className="group flex flex-col overflow-hidden rounded-lg border border-rule bg-surface shadow-sm transition-[transform,border-color,box-shadow] duration-200 hover:border-accent hover:shadow-md motion-safe:hover:-translate-y-0.5"
              >
                <div className="border-b border-rule/60">
                  <Art id={`vig-${d}-${lang}`} />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <h3 className="font-display text-2xl font-semibold group-hover:text-accent">{t.tools[d]}</h3>
                  <p className="mt-2 flex-1 text-ink-2">{h.demos[d]}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-display text-lg font-semibold text-accent">
                    {h.openDemo}
                    <span aria-hidden="true" className="transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                      →
                    </span>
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
