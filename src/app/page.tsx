import Image from "next/image";
import Link from "next/link";

const PILLARS = [
  {
    title: "Financial health",
    text: "Runway, burn multiple, unit economics and growth efficiency, scored against the benchmarks investors use.",
  },
  {
    title: "Fraud detection",
    text: "Forensic-accounting tests on transaction ledgers: Benford's Law, duplicate payments, split payments under approval limits and more.",
  },
  {
    title: "Statement forensics",
    text: "Earnings-manipulation and distress models applied to two years of financial statements.",
  },
];

const STEPS = [
  {
    n: "I",
    title: "Bring the numbers",
    text: "Type in a startup's monthly figures, upload a CSV ledger, or enter two years of financial statements. Example data is included for every tool.",
  },
  {
    n: "II",
    title: "Fivisor runs the tests",
    text: "Established, published methods run instantly in your browser. Nothing is uploaded, stored or shared.",
  },
  {
    n: "III",
    title: "Read one clear summary",
    text: "Every result comes with a score, a plain-language explanation and the benchmark it was judged against, so you know where to look next.",
  },
];

const DEMOS = [
  {
    href: "/startup",
    title: "Startup Health",
    text: "Runway, net burn, burn multiple, LTV:CAC, CAC payback and the Rule of 40, with a 0–100 health score and a 36-month cash projection.",
  },
  {
    href: "/fraud",
    title: "Transaction Scan",
    text: "Upload a ledger to test it against Benford's Law and flag duplicates, reused invoice numbers, near-threshold amounts, outliers, round sums and weekend postings.",
  },
  {
    href: "/statements",
    title: "Statement Forensics",
    text: "Beneish M-Score for earnings manipulation and Altman Z″-Score for financial distress, with statement-level red flags.",
  },
];

const REFERENCES = [
  { cite: "Benford, F. (1938). The law of anomalous numbers. Proceedings of the American Philosophical Society, 78(4), 551–572.", used: "Transaction Scan" },
  { cite: "Nigrini, M. J. (2012). Benford's Law: Applications for Forensic Accounting, Auditing, and Fraud Detection. Wiley.", used: "Transaction Scan — conformity thresholds" },
  { cite: "Iglewicz, B., & Hoaglin, D. C. (1993). How to Detect and Handle Outliers. ASQC Quality Press.", used: "Transaction Scan — modified z-score" },
  { cite: "Association of Certified Fraud Examiners (2024). Occupational Fraud 2024: A Report to the Nations.", used: "Transaction Scan — red-flag patterns" },
  { cite: "Beneish, M. D. (1999). The detection of earnings manipulation. Financial Analysts Journal, 55(5), 24–36.", used: "Statement Forensics — M-Score" },
  { cite: "Altman, E. I. (1968). Financial ratios, discriminant analysis and the prediction of corporate bankruptcy. The Journal of Finance, 23(4), 589–609.", used: "Statement Forensics — Z-Score" },
  { cite: "Altman, E. I., & Hotchkiss, E. (2006). Corporate Financial Distress and Bankruptcy (3rd ed.). Wiley.", used: "Statement Forensics — Z″ model for private and non-manufacturing firms" },
  { cite: "Sacks, D. (2020). The Burn Multiple. Craft Ventures.", used: "Startup Health — burn multiple" },
  { cite: "Feld, B. (2015). The Rule of 40% for a Healthy SaaS Company. Feld Thoughts.", used: "Startup Health — Rule of 40" },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero-sky relative isolate overflow-hidden border-b border-rule" aria-labelledby="hero-title">
        <div className="halftone pointer-events-none absolute inset-0 -z-10 opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute bottom-0 right-0 top-0 -z-10 aspect-[560/782] max-w-full opacity-30 sm:opacity-100"
          style={{ maskImage: "linear-gradient(to right, transparent 0%, #000 30%)", WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 30%)" }}
          aria-hidden="true"
        >
          <Image src="/hero-temple.webp" alt="" fill preload sizes="(min-width: 640px) 560px, 100vw" className="object-cover object-bottom" />
        </div>
        <Mountains />
        <div className="mx-auto flex min-h-[calc(100svh-4.6rem)] max-w-7xl flex-col justify-center px-5 py-20 sm:px-8 lg:min-h-[760px]">
          <div className="max-w-2xl">
            <h1 id="hero-title" className="font-display text-[clamp(4rem,10vw,8.25rem)] font-semibold leading-[0.95] tracking-wide text-ink">
              FIVISOR
            </h1>
            <p className="mt-5 font-display text-[clamp(1.55rem,3.2vw,2.6rem)] font-medium leading-tight text-ink">
              Startup Finance &amp; Fraud Analyzer
            </p>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink sm:text-[1.4rem]">
              Analyze a startup through its numbers. Fivisor combines financial health, fraud red flags and earnings-manipulation
              risk into one clear summary.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="#demo"
                className="rounded-md bg-ink px-6 py-3 font-display text-lg font-semibold tracking-wide text-cream shadow-sm transition-colors hover:bg-accent"
              >
                Try the Demo
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-md border-2 border-ink px-6 py-[0.6rem] font-display text-lg font-semibold tracking-wide text-ink transition-colors hover:bg-ink hover:text-cream"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading eyebrow="About" title="Due diligence, made legible" />
        <p className="max-w-3xl text-xl leading-relaxed text-ink-2">
          Fivisor is a financial analysis workbench for investors, founders, auditors and students. It reads a company from three
          angles, from the health of the business to the integrity of its records, and explains every finding in plain language.
        </p>
        <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="bg-surface p-7">
              <h3 className="font-display text-2xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-ink-2">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-rule bg-cream/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <SectionHeading eyebrow="How It Works" title="Three steps to a clear answer" />
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="font-display text-5xl font-semibold text-accent" aria-hidden="true">
                  {s.n}
                </span>
                <h3 className="mt-2 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <SectionHeading eyebrow="Demo" title="Try it with your own figures" />
        <p className="-mt-4 mb-10 max-w-3xl text-lg text-ink-2">Each tool opens with example data, so you can explore before entering your own.</p>
        <div className="grid gap-6 md:grid-cols-3">
          {DEMOS.map((d) => (
            <Link
              key={d.href}
              href={d.href}
              className="group flex flex-col rounded-lg border border-rule bg-surface p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
            >
              <h3 className="font-display text-2xl font-semibold group-hover:text-accent">{d.title}</h3>
              <p className="mt-2 flex-1 text-ink-2">{d.text}</p>
              <span className="mt-6 font-display text-lg font-semibold text-accent">Open demo →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* References */}
      <section id="references" className="border-t border-rule bg-cream/60">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <SectionHeading eyebrow="References" title="Built on published methods" />
          <ol className="max-w-4xl space-y-4">
            {REFERENCES.map((r, i) => (
              <li key={r.cite} className="flex gap-4">
                <span className="tabular w-6 shrink-0 text-right font-display text-lg font-semibold text-accent">{i + 1}.</span>
                <div>
                  <p>{r.cite}</p>
                  <p className="text-sm text-ink-2">Used in: {r.used}</p>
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
      <p className="font-display text-lg font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 className="mt-1 font-display text-4xl font-semibold leading-tight sm:text-5xl">{title}</h2>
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
