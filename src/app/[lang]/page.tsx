import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Arrow, ChipText, DISCIPLINES, Eyebrow, Icon, TOOL_ICONS, TOOL_TONES, type IconName, type ToneName } from "@/components/brand";
import { EnterOnce, RevealOnScroll } from "@/components/motion";
import { HERO_CASE, ProductWindow } from "@/components/ProductWindow";
import { StatusIcon } from "@/components/ui";
import { fmtShare, verificationTone, zoneTone } from "@/components/umkm";
import { ACCOUNTING_CASES, LEGAL_CASES, MANAGEMENT_CASES, RED_FLAGS, TEST_CASES } from "@/data/dataset";
import type { Dict } from "@/i18n/dictionaries";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import type { Lang } from "@/lib/lang";
import { analyzeUmkm, INDICATORS, type UmkmResult, type UmkmStatus } from "@/lib/umkm";
import rice from "@/assets/rice-terraces.jpg";
import sky from "@/assets/sky-hills.jpg";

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

/** The stand-in photographs on this page, credited after the sources as their licences ask (home.refPhotos, same order). */
const PHOTO_CREDITS = [
  {
    by: "solarisgirl",
    title: "Blue skies and green hills",
    licence: "CC BY-SA 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Blue_skies_and_green_hills_(23317241020).jpg",
  },
  {
    by: "Vyacheslav Argenberg",
    title: "Rice terraces, Bali",
    licence: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Rice_terraces,_Bali.jpg",
  },
];

/** Revenue, costs, cash, receivables and debt. */
const FIELD_COUNT = 5;
const ZONES = ["sehat", "waspada", "berisiko"] as const;
/** Margin, receivables, cash to profit, debt. Their cards stay neutral: inside them colour means a zone. */
const INDICATOR_ICONS: IconName[] = ["pulse", "doc", "calc", "bank"];
/** Benford's expected first-digit shares, log10(1 + 1/d), for the scan's card. */
const BENFORD = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => Math.log10(1 + 1 / d));

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
/** The i-th of n parts' delay in a wave of `spread` ms: the gaps shrink as it goes (globals.css, Arrivals). */
const wave = (i: number, n: number, spread: number) => Math.round(spread * (1 - (1 - i / Math.max(1, n - 1)) ** 2));
const H2 = "text-balance text-[2.25rem] font-medium leading-[1.12] tracking-[-0.03em] sm:text-5xl lg:text-[3.4rem]";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "", undefined, t.meta.siteDescription);
}

export default async function Home(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const h = t.home;
  const a = h.about;
  const hero = analyzeUmkm(TEST_CASES.find((c) => c.code === HERO_CASE)!);
  const facts = [
    { value: String(FIELD_COUNT), label: a.facts.inputs, tone: "acc" },
    { value: String(RED_FLAGS.length), label: a.facts.flags, tone: "law" },
    { value: String(ACCOUNTING_CASES.length + LEGAL_CASES.length + MANAGEMENT_CASES.length), label: a.facts.cases, tone: "mgmt" },
  ] as const;
  const audienceIcons: IconName[] = ["store", "cap", "bank"];
  const badgeCut = h.badge.lastIndexOf(" ");
  const badgeLead = h.badge.slice(0, badgeCut);
  const badgeEnd = h.badge.slice(badgeCut + 1);

  return (
    <>
      {/* Hero: the promise over a bright sky, the product rising from the fields */}
      <section id={`hero-${lang}`} data-enter="" aria-labelledby={`hero-title-${lang}`} className="relative isolate overflow-hidden">
        <EnterOnce target={`hero-${lang}`} />
        <RevealOnScroll root={`main-${lang}`} />
        <div className="absolute inset-x-0 top-0 -z-10 h-[46rem] sm:h-[52rem] lg:h-[56rem]">
          <Image
            src={sky}
            alt={h.heroAlt}
            fill
            preload
            sizes="(max-width: 639px) 340vw, (max-width: 1023px) 200vw, 100vw"
            placeholder="blur"
            data-source="stand-in"
            className="object-cover object-[50%_30%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(247,249,252,0.55)_0%,rgba(247,249,252,0.2)_30%,rgba(247,249,252,0.1)_55%,rgba(247,249,252,0.6)_80%,#f7f9fc_100%)]" />
          {/* Morning haze behind the copy, so the words sit on calm light and the hills stay at the edges */}
          <div className="absolute inset-0 bg-[radial-gradient(52%_42%_at_50%_44%,rgba(247,249,252,0.94)_0%,rgba(247,249,252,0.78)_42%,rgba(247,249,252,0)_100%)] max-lg:bg-[linear-gradient(180deg,rgba(247,249,252,0.1)_0%,rgba(247,249,252,0.86)_22%,rgba(247,249,252,0.9)_82%,rgba(247,249,252,0.2)_100%)]" />
        </div>

        <div className="mx-auto max-w-6xl px-5 pt-32 text-center sm:px-8 sm:pt-36 short:pt-28">
          {/* The one hard fact, as a quiet line that leads to the 30 cases further down.
              It runs as one sentence, so on a phone it wraps like text, its last word kept with the arrow. */}
          <a href={`#cases-${lang}`} className="e-up group inline-block py-2.5 text-sm font-medium leading-6 text-ink-2 transition-colors hover:text-ink">
            <Icon name="check" className="mr-2 inline-block h-4 w-4 align-[-0.1875rem] text-accent" />
            <span className="tabular text-ink">30/30</span>
            <span aria-hidden="true" className="mx-2">·</span>
            {badgeLead}{" "}
            <span className="whitespace-nowrap">
              {badgeEnd}
              <Arrow className="ml-2 inline-block h-3.5 w-3.5 align-[-0.125rem]" />
            </span>
          </a>
          {/* The headline leads: its words rise one after another; the lead, actions and window follow while it lands */}
          <h1
            id={`hero-title-${lang}`}
            className="mx-auto mt-4 max-w-5xl text-balance text-[2.5rem] font-medium leading-[1.12] tracking-[-0.03em] sm:text-[3.4rem] lg:text-[clamp(3.25rem,min(4.6vw,8svh),4.25rem)]"
          >
            <ChipText text={h.headline} tones={["acc", "law", "mgmt"]} icons={["calc", "scale", "flag"]} rise={{ start: 80 }} />
          </h1>
          <p className="e-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-2 sm:text-xl short:mt-4" style={delay(260)}>
            {h.lead}
          </p>
          <div className="e-up mt-9 flex flex-col justify-center gap-3 min-[460px]:flex-row short:mt-6" style={delay(330)}>
            <Link href={`/${lang}/umkm`} className="btn btn-primary group">
              {h.ctaDemo}
              <Arrow />
            </Link>
            <Link href={`#${t.anchors.how}`} className="btn btn-secondary">
              {h.ctaHow}
            </Link>
          </div>
        </div>

        <div className="e-rise mx-auto mt-14 max-w-6xl px-3 pb-20 sm:px-8 sm:pb-28 short:mt-10" style={delay(440)}>
          <ProductWindow t={t} />
        </div>
      </section>

      {/* About: what Fivisor is, why three disciplines, who made it and who it is for */}
      <section id={t.anchors.about} aria-labelledby={`about-title-${lang}`} className="ground-sky">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <div data-reveal="head" className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
            <div>
              <h2 id={`about-title-${lang}`} className={H2}>
                <ChipText text={a.title} tones={["mgmt"]} icons={["leaf"]} rise={{}} />
              </h2>
            </div>
            <p className="r-up text-xl leading-relaxed text-ink" style={delay(200)}>
              {a.lead}
            </p>
          </div>

          <dl className="mt-14 grid gap-4 sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} data-tone={f.tone} data-reveal="" className="r-card flex flex-col rounded-3xl bg-[var(--tone-soft)] p-5 sm:p-6">
                <dt className="font-medium text-[var(--tone-ink)]">{f.label}</dt>
                {/* A stat is its figure and its label: an upright serif figure, the italic kept for words in chips */}
                <dd className="tabular order-first mb-5 font-serif text-[2.4rem] leading-[0.8] text-[var(--tone-ink)] sm:mb-8 sm:text-[3.25rem]">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div data-reveal="" className="card r-card grid gap-6 p-7 text-lg leading-relaxed text-ink-2 md:grid-cols-2 md:gap-10 sm:p-9">
              <p>{a.why}</p>
              <p>{a.team}</p>
            </div>
            <div data-reveal="" className="card r-card p-7 sm:p-9">
              <h3 className="text-[1.375rem] font-semibold tracking-[-0.02em]">{a.rulesTitle}</h3>
              <ul className="mt-4 space-y-3.5">
                {a.rules.map((x) => (
                  <li key={x} className="flex gap-3 text-ink-2" data-tone="mgmt">
                    <span className="tile-soft mt-0.5 h-7 w-7 rounded-lg">
                      <Icon name="shield" className="h-4 w-4" />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 data-reveal="" className="r-up mt-16 text-[1.375rem] font-semibold tracking-[-0.02em]">
            {a.audienceTitle}
          </h3>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {a.audience.map((x, i) => (
              <li key={x.title} data-reveal="" className="card r-card p-6" data-tone="neutral">
                <span className="tile h-11 w-11">
                  <Icon name={audienceIcons[i]} />
                </span>
                <p className="mt-5 text-lg font-semibold">{x.title}</p>
                <p className="mt-1.5 text-ink-2">{x.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works: the three questions, in order, each with what it returns for the hero's case */}
      <section id={t.anchors.how} aria-labelledby={`how-title-${lang}`}>
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <SectionHead eyebrow={h.eyebrows.how} tone="law" id={`how-title-${lang}`} title={h.howTitle} chipTone="law" chipIcon="grid" lead={h.howLead} />
          <ol className="mt-14 grid gap-5 lg:grid-cols-3">
            {h.steps.map((s, i) => (
              <li key={s.title} data-reveal="" className="card r-card flex min-w-0 flex-col p-6 sm:p-7" data-tone={DISCIPLINES[i].tone}>
                <div className="flex items-start justify-between">
                  <span className="tile h-12 w-12 rounded-2xl">
                    <Icon name={DISCIPLINES[i].icon} className="h-6 w-6" />
                  </span>
                  <span className="tabular font-serif text-[3.25rem] italic leading-[0.8] text-[var(--tone)]">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-7 text-sm font-semibold text-[var(--tone-ink)]">{s.title}</p>
                <h3 className="mt-1 text-balance text-[1.375rem] font-semibold leading-snug tracking-[-0.02em]">{s.question}</h3>
                <p className="mt-3 text-ink-2">{s.text}</p>
                <div className="mt-auto pt-7">
                  <StepPreview step={i} r={hero} lang={lang} t={t} />
                  <p className="mt-4 text-sm text-ink-2">
                    <span className="font-semibold text-ink">{h.outputLabel}:</span> {s.output}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The four indicators and their zones */}
      <section id={t.anchors.indicators} aria-labelledby={`ind-title-${lang}`} className="ground-meadow">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <SectionHead eyebrow={h.eyebrows.indicators} tone="mgmt" id={`ind-title-${lang}`} title={h.indicatorsTitle} chipTone="acc" chipIcon="pulse" lead={h.indicatorsText} />
          <ul className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {INDICATORS.map((k, n) => {
              const ind = t.umkm.indicators[k];
              return (
                <li key={k} data-reveal="" className="card r-card flex min-w-0 flex-col p-6" data-tone="neutral">
                  <span className="tile h-10 w-10">
                    <Icon name={INDICATOR_ICONS[n]} />
                  </span>
                  <h3 className="mt-5 text-[1.375rem] font-semibold leading-snug tracking-[-0.02em]">{ind.name}</h3>
                  <p className="mt-1.5 text-ink-2">{ind.means}</p>
                  <p className="tabular mt-3 w-fit rounded-lg bg-[var(--tone-soft)] px-2.5 py-1 text-sm font-medium text-[var(--tone-ink)]">{ind.formula}</p>
                  <dl className="mt-auto space-y-2 border-t border-line pt-5">
                    {ZONES.map((z) => (
                      <div key={z} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3" data-tone={zoneTone(z)}>
                        <dt>
                          <span className="pill px-2.5 py-1 text-xs">
                            <StatusIcon tone={zoneTone(z)} size={8} />
                            {t.umkm.zones[z]}
                          </span>
                        </dt>
                        <dd className="tabular text-sm text-ink">{ind[z]}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              );
            })}
          </ul>
          <div data-reveal="" className="card r-card mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:p-7" data-tone="sun">
            <span className="tile h-11 w-11">
              <Icon name="alert" />
            </span>
            <p className="max-w-4xl text-lg text-ink">{h.statusRule}</p>
          </div>
        </div>
      </section>

      {/* The page's moment: every test case of the group's dataset, recomputed, over the rice fields */}
      <section aria-labelledby={`cases-${lang}`} className="relative isolate overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[26rem] lg:h-full">
          <Image src={rice} alt={h.casesAlt} fill sizes="(max-width: 1023px) 160vw, 115vw" placeholder="blur" data-source="stand-in" className="object-cover object-[50%_40%]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,27,51,0)_40%,rgba(13,27,51,0.22))]" />
        </div>
        <div className="mx-auto grid max-w-7xl gap-4 px-5 pb-24 pt-56 sm:px-8 sm:pb-32 sm:pt-72 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div data-reveal="head" className="card flex flex-col bg-white/95 p-7 backdrop-blur sm:p-9">
            <h2 id={`cases-${lang}`} className="text-balance text-[2.25rem] font-medium leading-[1.12] tracking-[-0.03em] sm:text-5xl">
              <ChipText text={h.statement} tones={["mgmt"]} icons={["grid"]} rise={{}} />
            </h2>
            <p className="r-up mt-6 text-lg leading-relaxed text-ink-2" style={delay(200)}>
              {h.statementText}
            </p>
            <div className="r-up mt-auto pt-8" style={delay(280)}>
              <Link href={`/${lang}/data`} className="btn btn-secondary group">
                {h.cases.open}
                <Arrow />
              </Link>
            </div>
          </div>
          <CasesFigure t={t} />
        </div>
      </section>

      {/* Tools */}
      <section id={t.anchors.demo} aria-labelledby={`tools-title-${lang}`}>
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
          <SectionHead eyebrow={h.eyebrows.tools} tone="sun" id={`tools-title-${lang}`} title={h.demoTitle} chipTone="sun" chipIcon="grid" lead={h.demoLead} />
          <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <li data-reveal="" className="r-card md:col-span-2">
              <ToolCard lang={lang} t={t} slug="umkm" wide>
                <UmkmPreview t={t} r={hero} />
              </ToolCard>
            </li>
            <li data-reveal="" className="r-card">
              <ToolCard lang={lang} t={t} slug="startup">
                <ul className="flex flex-wrap gap-1.5">
                  {["Runway", "Burn multiple", "LTV:CAC", "CAC payback", "Rule of 40"].map((m) => (
                    <li key={m} className="rounded-full bg-acc-soft px-2.5 py-1 text-xs font-semibold text-acc-ink">
                      {m}
                    </li>
                  ))}
                </ul>
              </ToolCard>
            </li>
            <li data-reveal="" className="r-card">
              <ToolCard lang={lang} t={t} slug="fraud">
                <div className="flex h-20 items-end gap-1.5" aria-hidden="true">
                  {BENFORD.map((p, i) => (
                    <span key={i} className="flex flex-1 flex-col items-center gap-1">
                      <span
                        className="r-bar w-full rounded-t-md bg-law"
                        style={{ height: `${(p / BENFORD[0]) * 56}px`, opacity: 1 - i * 0.07, ...delay(220 + wave(i, BENFORD.length, 240)) }}
                      />
                      <span className="tabular text-[0.625rem] font-medium text-muted">{i + 1}</span>
                    </span>
                  ))}
                </div>
              </ToolCard>
            </li>
            <li data-reveal="" className="r-card">
              <ToolCard lang={lang} t={t} slug="statements">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p className="rounded-xl bg-sun-soft px-3 py-2">
                    <span className="block text-xs font-medium text-[#8a5a00]">Beneish M</span>
                    <span className="tabular font-semibold">&gt; −1.78</span>
                  </p>
                  <p className="rounded-xl bg-sun-soft px-3 py-2">
                    <span className="block text-xs font-medium text-[#8a5a00]">Altman Z″</span>
                    <span className="tabular font-semibold">1.1 · 2.6</span>
                  </p>
                </div>
              </ToolCard>
            </li>
            <li data-reveal="" className="r-card">
              <Link href={`/${lang}/data`} className="card lift group flex h-full flex-col p-6" data-tone="acc">
                <div className="flex items-start justify-between gap-4">
                  <span className="tile h-11 w-11">
                    <Icon name="table" />
                  </span>
                  <Arrow className="mt-1 h-5 w-5 text-muted" />
                </div>
                <p className="mt-5 text-lg font-semibold">{t.nav.data}</p>
                <p className="mt-1.5 text-ink-2">{t.meta.dataDescription}</p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                  {["W01–W30", "K1–K40", "H1–H40", "M1–M20", "RF01–RF12"].map((m) => (
                    <li key={m} className="tabular rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-2">
                      {m}
                    </li>
                  ))}
                </ul>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* References */}
      <section id={t.anchors.references} aria-labelledby={`ref-title-${lang}`} className="ground-sky">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-28">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
            <div data-reveal="head">
              <h2 id={`ref-title-${lang}`} className={H2}>
                <ChipText text={h.refTitle} tones={["acc"]} rise={{}} />
              </h2>
              <p className="r-up mt-6 inline-flex items-center gap-2 text-sm text-ink-2" style={delay(200)}>
                <StatusIcon tone="warn" size={10} />
                {h.verify}
              </p>
            </div>
            <ol data-reveal="" className="card r-card divide-y divide-line px-6 sm:px-8">
              {REFERENCES.map((r, i) => (
                <li key={r.cite} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 py-4">
                  <span className="tabular text-sm leading-6 text-muted">{i + 1}</span>
                  <div className="min-w-0 break-words">
                    <p className="leading-6">{r.cite}</p>
                    <p className="mt-1 text-sm text-muted">
                      {h.usedIn} {h.refUsed[i]}
                      {r.verify && (
                        <span className="pill ml-2 px-2 py-0.5 text-xs" data-tone="warn">
                          {h.verify}
                        </span>
                      )}
                    </p>
                  </div>
                </li>
              ))}
              {PHOTO_CREDITS.map((c, i) => (
                <li key={c.href} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-2 py-4">
                  <span className="tabular text-sm leading-6 text-muted">{REFERENCES.length + i + 1}</span>
                  <div className="min-w-0 break-words">
                    <p className="leading-6">
                      {c.by}.{" "}
                      <a href={c.href} className="draw" rel="noreferrer">
                        {c.title}
                      </a>
                      . Wikimedia Commons, {c.licence}.
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {h.usedIn} {h.refPhotos[i]}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Close: one more way in */}
      <section aria-labelledby={`close-title-${lang}`}>
        <div className="mx-auto max-w-7xl px-5 pb-16 pt-24 sm:px-8 sm:pb-24 sm:pt-28">
          <div data-reveal="head" className="ground-dawn rounded-[2rem] border border-white px-6 py-16 text-center shadow-card sm:px-12 sm:py-20">
            <h2 id={`close-title-${lang}`} className={`mx-auto max-w-3xl ${H2}`}>
              <ChipText text={h.close.title} tones={["mgmt"]} icons={["store"]} rise={{}} />
            </h2>
            <p className="r-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-2" style={delay(200)}>
              {h.close.text}
            </p>
            <div className="r-up mt-9 flex flex-col justify-center gap-3 min-[460px]:flex-row" style={delay(260)}>
              <Link href={`/${lang}/umkm`} className="btn btn-primary group">
                {h.close.primary}
                <Arrow />
              </Link>
              <Link href={`/${lang}/data`} className="btn btn-secondary">
                {h.close.secondary}
              </Link>
            </div>
            {/* What it costs to try, right before trying it (the About section already gives the figures) */}
            <ul className="r-fade mt-10 flex flex-wrap justify-center gap-3" style={delay(340)}>
              {h.assurances.map((x) => (
                <li key={x} className="flex items-center gap-2.5 rounded-xl border border-line bg-white/85 py-2 pl-2 pr-4 text-sm font-medium text-ink">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/10 text-accent" aria-hidden="true">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, tone, id, title, chipTone, chipIcon, lead }: { eyebrow: string; tone: ToneName; id: string; title: string; chipTone: ToneName; chipIcon: IconName; lead: string }) {
  return (
    <div data-reveal="head" className="mx-auto max-w-3xl text-center">
      <Eyebrow tone={tone} className="r-fade">
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className={`mt-5 ${H2}`}>
        <ChipText text={title} tones={[chipTone]} icons={[chipIcon]} rise={{}} />
      </h2>
      <p className="r-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-2" style={delay(200)}>
        {lead}
      </p>
    </div>
  );
}

/** What each step returns for the hero's case, as a small piece of the tool. */
function StepPreview({ step, r, lang, t }: { step: number; r: UmkmResult; lang: Lang; t: Dict }) {
  const u = t.umkm;
  const caseLang = lang === "id" ? undefined : "id";
  const head = (
    <p className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
      {t.home.panel.label(HERO_CASE)}
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--tone)]" aria-hidden="true" />
    </p>
  );

  if (step === 0) {
    return (
      <div className="rounded-2xl bg-surface-2 p-3">
        {head}
        <ul className="space-y-1.5">
          {r.indicators.map((i) => (
            <li key={i.key} className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3 py-2 text-sm" data-tone={zoneTone(i.zone)}>
              <span className="min-w-0 leading-snug text-ink-2">{u.indicators[i.key].name}</span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="tabular font-semibold">{fmtShare(i.value)}</span>
                <span className="pill px-2 py-0.5 text-[0.6875rem]">{u.zones[i.zone]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const rows =
    step === 1
      ? r.decisions.legal.map((code) => {
          const c = LEGAL_CASES.find((x) => x.code === code)!;
          return { code, topic: c.topic, tag: c.verification, tagTone: verificationTone(c.verification) };
        })
      : r.decisions.management.map((code) => ({ code, topic: MANAGEMENT_CASES.find((x) => x.code === code)!.topic, tag: "", tagTone: "neutral" as const }));

  return (
    <div className="rounded-2xl bg-surface-2 p-3">
      {head}
      {rows.length === 0 ? (
        <p className="rounded-xl bg-surface px-3 py-2 text-sm text-ink-2">{u.decisions.legal.none}</p>
      ) : (
        <ul className="space-y-1.5">
          {rows.slice(0, 3).map((x) => (
            <li key={x.code} className="flex items-center gap-2.5 rounded-xl bg-surface px-3 py-2 text-sm">
              {step === 2 ? (
                <span className="grid h-4 w-4 shrink-0 place-items-center rounded-[0.3rem] border-2 border-[var(--tone)]" aria-hidden="true" />
              ) : null}
              <span className="tabular shrink-0 font-semibold text-[var(--tone-ink)]">{x.code}</span>
              <span lang={caseLang} className="min-w-0 flex-1 leading-snug text-ink-2">
                {x.topic}
              </span>
              {x.tag && (
                <span className="pill shrink-0 px-2 py-0.5 text-[0.6875rem]" data-tone={x.tagTone} title={u.verification[x.tag as "R" | "S" | "V"]}>
                  {x.tag}
                </span>
              )}
            </li>
          ))}
          {rows.length > 3 && <li className="px-3 pt-0.5 text-xs font-medium text-muted">+{rows.length - 3}</li>}
        </ul>
      )}
    </div>
  );
}

/** All 30 test cases as tiles: Fivisor's status for each, checked against the dataset's label. */
function CasesFigure({ t }: { t: Dict }) {
  const u = t.umkm;
  const rows = TEST_CASES.map((w) => {
    const status = analyzeUmkm(w).status;
    return { code: w.code, status, ok: status === (w.label.toLowerCase() as UmkmStatus), edge: Number(w.code.slice(1)) > 20 };
  });
  const matched = rows.filter((r) => r.ok).length;

  return (
    <figure data-reveal="" className="card bg-white/95 p-5 backdrop-blur sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <figcaption>
          <span className="block font-semibold">{t.home.cases.title}</span>
          <span className="mt-1 block text-sm text-ink-2">{t.home.cases.matched(matched, rows.length)}</span>
        </figcaption>
        {/* The count lands with the last tiles of the wave */}
        <p className="r-up tabular font-serif text-[3.25rem] leading-[0.8] text-mgmt-ink" style={delay(560)}>
          {matched}
          <span className="text-3xl text-muted">/{rows.length}</span>
        </p>
      </div>
      <ul className="mt-6 grid grid-cols-3 gap-2 min-[420px]:grid-cols-5 sm:grid-cols-6">
        {rows.map((r, i) => (
          <li
            key={r.code}
            data-tone={zoneTone(r.status)}
            className={`r-pop rounded-xl bg-[var(--tone-soft)] px-2.5 py-2 ${r.edge ? "outline-1 -outline-offset-1 outline-dashed outline-[var(--tone)]" : ""}`}
            style={delay(wave(i, rows.length, 520))}
          >
            <span className="tabular block text-sm font-semibold text-ink">{r.code}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[var(--tone-ink)]">
              <StatusIcon tone={zoneTone(r.status)} size={8} />
              {u.zones[r.status]}
              {!r.ok && <span className="text-critical-ink">≠</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-2">{t.home.cases.edge}</p>
    </figure>
  );
}

function ToolCard({ lang, t, slug, wide, children }: { lang: Lang; t: Dict; slug: keyof typeof TOOL_ICONS; wide?: boolean; children: ReactNode }) {
  const h = t.home;
  return (
    <Link
      href={`/${lang}/${slug}`}
      data-tone={TOOL_TONES[slug]}
      className={`card lift group flex h-full flex-col p-6 ${wide ? "md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-8 md:p-8" : ""}`}
      style={wide ? { background: "linear-gradient(140deg, var(--mgmt-soft) 0%, #fff 55%, var(--acc-soft) 130%)" } : undefined}
    >
      <div className="flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <span className="tile h-11 w-11">
            <Icon name={TOOL_ICONS[slug]} />
          </span>
          <Arrow className="mt-1 h-5 w-5 text-muted md:hidden" />
        </div>
        <p className={`mt-5 font-semibold ${wide ? "text-2xl tracking-[-0.02em]" : "text-lg"}`}>{t.tools[slug]}</p>
        <p className="mt-1.5 text-ink-2">{h.demos[slug]}</p>
        <p className="mt-4 w-fit rounded-full bg-[var(--tone-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--tone-ink)]">{h.inputs[slug]}</p>
        {wide && (
          <span className="mt-auto hidden items-center gap-1.5 pt-6 font-semibold text-accent md:inline-flex">
            {h.openDemo}
            <Arrow />
          </span>
        )}
      </div>
      <div className={wide ? "mt-6 md:mt-0" : "mt-auto pt-6"}>{children}</div>
    </Link>
  );
}

/** The SME check's form and verdict for the hero's case, in small. */
function UmkmPreview({ t, r }: { t: Dict; r: UmkmResult }) {
  const u = t.umkm;
  const w = TEST_CASES.find((c) => c.code === HERO_CASE)!;
  const fields = (["pendapatan", "biaya", "kas", "piutang", "utang"] as const).map((k) => ({ k, label: u.fields[k], value: w[k] }));
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card" aria-hidden="true">
      <div className="space-y-2">
        {fields.map((f) => (
          <div key={f.k} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm">
            <span className="text-ink-2">{f.label}</span>
            <span className="tabular font-semibold">
              <span className="font-normal text-muted">Rp </span>
              {f.value} {u.suffix}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl px-3 py-2.5" data-tone={zoneTone(r.status)} style={{ background: "var(--tone-soft)" }}>
        <span className="text-sm font-medium text-ink-2">{u.statusTitle}</span>
        <span className="font-serif text-2xl italic leading-none text-[var(--tone-ink)]">{u.zones[r.status]}</span>
      </div>
    </div>
  );
}
