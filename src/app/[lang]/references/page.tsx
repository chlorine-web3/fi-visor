import type { Metadata } from "next";
import { PageHeader, StatusIcon } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/references", t.meta.refsTitle, t.meta.refsDescription);
}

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

/** The stand-in photograph on the home page, credited after the sources as its licence asks (home.refPhotos, same order). */
const PHOTO_CREDITS = [
  {
    by: "solarisgirl",
    title: "Blue skies and green hills",
    licence: "CC BY-SA 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Blue_skies_and_green_hills_(23317241020).jpg",
  },
];

export default async function ReferencesPage(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  const h = t.home;

  return (
    <div className="relative isolate">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[linear-gradient(180deg,#dcebff_0%,#eaf6ef_55%,var(--page)_100%)]" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-32 sm:px-8 sm:pt-40">
        <PageHeader id={`head-refs-${lang}`} title={h.refTitle} lead={h.refLead} />
        <p className="mb-8 inline-flex items-center gap-2 text-sm text-ink-2">
          <StatusIcon tone="warn" size={10} />
          {h.verify}
        </p>

        <ol className="card max-w-4xl divide-y divide-line px-6 sm:px-8">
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
  );
}
