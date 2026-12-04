import type { Lang } from "./lang";

/**
 * Financial-statement forensics:
 *  - Beneish M-Score (8-variable model, Beneish 1999) — likelihood of earnings manipulation
 *  - Altman Z''-Score (private / non-manufacturing variant) — financial distress
 */

export interface YearFigures {
  revenue: number;
  cogs: number;
  receivables: number;
  currentAssets: number;
  ppe: number; // net property, plant & equipment
  securities: number; // long-term investments (0 if none)
  totalAssets: number;
  depreciation: number;
  sga: number; // selling, general & administrative expense
  netIncome: number; // income from continuing operations
  cfo: number; // cash flow from operations
  currentLiabilities: number;
  longTermDebt: number;
  totalLiabilities: number;
  retainedEarnings: number;
  ebit: number;
}

export const FIELD_LABELS: Record<keyof YearFigures, string> = {
  revenue: "Revenue",
  cogs: "Cost of goods sold",
  receivables: "Accounts receivable",
  currentAssets: "Current assets",
  ppe: "PP&E (net)",
  securities: "Long-term investments",
  totalAssets: "Total assets",
  depreciation: "Depreciation",
  sga: "SG&A expense",
  netIncome: "Net income",
  cfo: "Cash flow from operations",
  currentLiabilities: "Current liabilities",
  longTermDebt: "Long-term debt",
  totalLiabilities: "Total liabilities",
  retainedEarnings: "Retained earnings",
  ebit: "EBIT (operating income)",
};

const FIELD_LABELS_ID: Record<keyof YearFigures, string> = {
  revenue: "Pendapatan",
  cogs: "Harga pokok penjualan",
  receivables: "Piutang usaha",
  currentAssets: "Aset lancar",
  ppe: "Aset tetap (neto)",
  securities: "Investasi jangka panjang",
  totalAssets: "Total aset",
  depreciation: "Penyusutan",
  sga: "Beban penjualan, umum & administrasi",
  netIncome: "Laba bersih",
  cfo: "Arus kas operasi",
  currentLiabilities: "Liabilitas jangka pendek",
  longTermDebt: "Utang jangka panjang",
  totalLiabilities: "Total liabilitas",
  retainedEarnings: "Laba ditahan",
  ebit: "EBIT (laba operasi)",
};

export function fieldLabels(lang: Lang = "en"): Record<keyof YearFigures, string> {
  return lang === "id" ? FIELD_LABELS_ID : FIELD_LABELS;
}

export const FIELD_ORDER = Object.keys(FIELD_LABELS) as (keyof YearFigures)[];

export type IndexKey = "DSRI" | "GMI" | "AQI" | "SGI" | "DEPI" | "SGAI" | "TATA" | "LVGI";

export interface IndexResult {
  key: IndexKey;
  name: string;
  value: number | null; // null if not computable
  used: number; // value used in the model (neutral fallback when null)
  coefficient: number;
  nonManipulatorMean: number;
  manipulatorMean: number;
  flagged: boolean;
  meaning: string;
}

export interface BeneishResult {
  mScore: number;
  indices: IndexResult[];
  zone: "likely" | "grey" | "unlikely";
  fallbacks: IndexKey[];
}

export interface AltmanResult {
  z: number | null;
  x1: number | null;
  x2: number | null;
  x3: number | null;
  x4: number | null;
  zone: "safe" | "grey" | "distress" | "na";
}

export interface StatementRedFlag {
  severity: "high" | "medium";
  text: string;
}

function div(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  const r = a / b;
  return Number.isFinite(r) ? r : null;
}

function ratioOfRatios(num: number | null, den: number | null): number | null {
  if (num === null || den === null) return null;
  return div(num, den);
}

/** Index names and meanings in Indonesian; English lives in META. */
const META_ID: Record<IndexKey, { name: string; meaning: string }> = {
  DSRI: { name: "Indeks hari penjualan dalam piutang", meaning: "Piutang yang tumbuh lebih cepat dari penjualan bisa menandakan pendapatan yang digelembungkan." },
  GMI: { name: "Indeks margin kotor", meaning: "Margin yang memburuk menekan manajemen untuk memanipulasi." },
  AQI: { name: "Indeks kualitas aset", meaning: "Naiknya porsi aset tak berwujud bisa menandakan biaya yang dikapitalisasi." },
  SGI: { name: "Indeks pertumbuhan penjualan", meaning: "Pertumbuhan tinggi menimbulkan tekanan untuk mempertahankan tren." },
  DEPI: { name: "Indeks penyusutan", meaning: "Laju penyusutan yang melambat dapat menaikkan laba yang dilaporkan." },
  SGAI: { name: "Indeks beban penjualan, umum & administrasi", meaning: "Beban overhead naik relatif terhadap penjualan." },
  TATA: { name: "Total akrual terhadap aset", meaning: "Laba yang tidak didukung arus kas — sinyal tunggal terkuat." },
  LVGI: { name: "Indeks leverage", meaning: "Leverage yang naik memperketat tekanan perjanjian utang." },
};

/** Beneish (1999) sample means, used for context & per-index flags. */
const META: Record<IndexKey, { name: string; coef: number; non: number; man: number; meaning: string; flagHigher: boolean }> = {
  DSRI: { name: "Days sales in receivables", coef: 0.92, non: 1.031, man: 1.465, flagHigher: true, meaning: "Receivables growing faster than sales can signal revenue inflation." },
  GMI: { name: "Gross margin index", coef: 0.528, non: 1.014, man: 1.193, flagHigher: true, meaning: "Deteriorating margins pressure management to manipulate." },
  AQI: { name: "Asset quality index", coef: 0.404, non: 1.039, man: 1.254, flagHigher: true, meaning: "Rising share of soft assets can signal capitalized costs." },
  SGI: { name: "Sales growth index", coef: 0.892, non: 1.134, man: 1.607, flagHigher: true, meaning: "High growth creates pressure to sustain the trend." },
  DEPI: { name: "Depreciation index", coef: 0.115, non: 1.001, man: 1.077, flagHigher: true, meaning: "Slowing depreciation rate can boost reported earnings." },
  SGAI: { name: "SG&A index", coef: -0.172, non: 1.054, man: 1.041, flagHigher: false, meaning: "Rising overhead relative to sales." },
  TATA: { name: "Total accruals to assets", coef: 4.679, non: 0.018, man: 0.031, flagHigher: true, meaning: "Earnings not backed by cash flow — the strongest single signal." },
  LVGI: { name: "Leverage index", coef: -0.327, non: 1.037, man: 1.111, flagHigher: false, meaning: "Rising leverage tightens debt-covenant pressure." },
};

export const BENEISH_INTERCEPT = -4.84;
export const BENEISH_THRESHOLD = -1.78;
export const BENEISH_GREY = -2.22;

export function beneish(cur: YearFigures, prev: YearFigures, lang: Lang = "en"): BeneishResult {
  const gm = (y: YearFigures) => div(y.revenue - y.cogs, y.revenue);
  const softAssets = (y: YearFigures) => {
    const r = div(y.currentAssets + y.ppe + y.securities, y.totalAssets);
    return r === null ? null : 1 - r;
  };
  const depRate = (y: YearFigures) => div(y.depreciation, y.depreciation + y.ppe);
  const lev = (y: YearFigures) => div(y.currentLiabilities + y.longTermDebt, y.totalAssets);

  const values: Record<IndexKey, number | null> = {
    DSRI: ratioOfRatios(div(cur.receivables, cur.revenue), div(prev.receivables, prev.revenue)),
    GMI: ratioOfRatios(gm(prev), gm(cur)),
    AQI: ratioOfRatios(softAssets(cur), softAssets(prev)),
    SGI: div(cur.revenue, prev.revenue),
    DEPI: ratioOfRatios(depRate(prev), depRate(cur)),
    SGAI: ratioOfRatios(div(cur.sga, cur.revenue), div(prev.sga, prev.revenue)),
    TATA: div(cur.netIncome - cur.cfo, cur.totalAssets),
    LVGI: ratioOfRatios(lev(cur), lev(prev)),
  };

  const fallbacks: IndexKey[] = [];
  let mScore = BENEISH_INTERCEPT;
  const indices: IndexResult[] = (Object.keys(META) as IndexKey[]).map((key) => {
    const m = META[key];
    const value = values[key];
    // Neutral fallback: 1 for ratio indices (no change), 0 for TATA (no accruals).
    const neutral = key === "TATA" ? 0 : 1;
    const used = value ?? neutral;
    if (value === null) fallbacks.push(key);
    mScore += m.coef * used;
    return {
      key,
      name: lang === "id" ? META_ID[key].name : m.name,
      value,
      used,
      coefficient: m.coef,
      nonManipulatorMean: m.non,
      manipulatorMean: m.man,
      flagged: m.flagHigher && value !== null && value >= m.man,
      meaning: lang === "id" ? META_ID[key].meaning : m.meaning,
    };
  });
  const zone = mScore > BENEISH_THRESHOLD ? "likely" : mScore > BENEISH_GREY ? "grey" : "unlikely";
  return { mScore, indices, zone, fallbacks };
}

/** Altman Z'' (1995) for private and non-manufacturing firms. Zones: > 2.6 safe, 1.1–2.6 grey, < 1.1 distress. */
export function altmanZ2(y: YearFigures): AltmanResult {
  const x1 = div(y.currentAssets - y.currentLiabilities, y.totalAssets);
  const x2 = div(y.retainedEarnings, y.totalAssets);
  const x3 = div(y.ebit, y.totalAssets);
  const x4 = div(y.totalAssets - y.totalLiabilities, y.totalLiabilities);
  if (x1 === null || x2 === null || x3 === null || x4 === null) {
    return { z: null, x1, x2, x3, x4, zone: "na" };
  }
  const z = 6.56 * x1 + 3.26 * x2 + 6.72 * x3 + 1.05 * x4;
  const zone = z > 2.6 ? "safe" : z >= 1.1 ? "grey" : "distress";
  return { z, x1, x2, x3, x4, zone };
}

const pct0 = (v: number) => (v * 100).toFixed(0);

const FLAG_TEXT = {
  en: {
    profitNoCash: "Reported profit but negative operating cash flow — earnings are not turning into cash.",
    weakCash: "Operating cash flow is less than half of net income.",
    receivables: (rec: number, rev: number) =>
      `Receivables grew ${pct0(rec)}% vs revenue ${pct0(rev)}% — possible premature or fictitious revenue.`,
    marginJump: (pts: number) => `Gross margin jumped ${pct0(pts)} points in one year — verify cost capitalization and revenue recognition.`,
    depreciation: "Depreciation rate fell more than 25% — check for changes in useful-life estimates.",
    negativeEquity: "Liabilities exceed assets (negative book equity).",
  },
  id: {
    profitNoCash: "Melaporkan laba tetapi arus kas operasi negatif — laba tidak berubah menjadi kas.",
    weakCash: "Arus kas operasi kurang dari setengah laba bersih.",
    receivables: (rec: number, rev: number) =>
      `Piutang tumbuh ${pct0(rec)}% sementara pendapatan ${pct0(rev)}% — kemungkinan pendapatan diakui terlalu dini atau fiktif.`,
    marginJump: (pts: number) => `Margin kotor melonjak ${pct0(pts)} poin dalam setahun — periksa kapitalisasi biaya dan pengakuan pendapatan.`,
    depreciation: "Laju penyusutan turun lebih dari 25% — periksa perubahan estimasi umur manfaat.",
    negativeEquity: "Liabilitas melebihi aset (ekuitas buku negatif).",
  },
} satisfies Record<Lang, unknown>;

export function statementRedFlags(cur: YearFigures, prev: YearFigures, lang: Lang = "en"): StatementRedFlag[] {
  const t = FLAG_TEXT[lang];
  const flags: StatementRedFlag[] = [];
  if (cur.netIncome > 0 && cur.cfo < 0) {
    flags.push({ severity: "high", text: t.profitNoCash });
  } else if (cur.netIncome > 0 && cur.cfo < cur.netIncome * 0.5) {
    flags.push({ severity: "medium", text: t.weakCash });
  }
  const revGrowth = div(cur.revenue - prev.revenue, Math.abs(prev.revenue));
  const recGrowth = div(cur.receivables - prev.receivables, Math.abs(prev.receivables));
  if (revGrowth !== null && recGrowth !== null && recGrowth > revGrowth + 0.2 && recGrowth > 0.1) {
    flags.push({ severity: "high", text: t.receivables(recGrowth, revGrowth) });
  }
  const gmCur = div(cur.revenue - cur.cogs, cur.revenue);
  const gmPrev = div(prev.revenue - prev.cogs, prev.revenue);
  if (gmCur !== null && gmPrev !== null && gmCur - gmPrev > 0.1) {
    flags.push({ severity: "medium", text: t.marginJump(gmCur - gmPrev) });
  }
  const depCur = div(cur.depreciation, cur.ppe + cur.depreciation);
  const depPrev = div(prev.depreciation, prev.ppe + prev.depreciation);
  if (depCur !== null && depPrev !== null && depPrev > 0 && depCur < depPrev * 0.75) {
    flags.push({ severity: "medium", text: t.depreciation });
  }
  if (cur.totalAssets > 0 && cur.totalLiabilities > cur.totalAssets) {
    flags.push({ severity: "high", text: t.negativeEquity });
  }
  return flags;
}

const VALIDATION = {
  en: {
    notNumber: (y: string, f: string) => `${y}: ${f} must be a number.`,
    revenue: (y: string) => `${y}: revenue must be greater than zero.`,
    assets: (y: string) => `${y}: total assets must be greater than zero.`,
    negative: (y: string, f: string) => `${y}: ${f} cannot be negative.`,
    assetSum: (y: string) => `${y}: current assets + PP&E + investments exceed total assets.`,
    liabilitySum: (y: string) => `${y}: current liabilities + long-term debt exceed total liabilities.`,
  },
  id: {
    notNumber: (y: string, f: string) => `${y}: ${f} harus berupa angka.`,
    revenue: (y: string) => `${y}: pendapatan harus lebih besar dari nol.`,
    assets: (y: string) => `${y}: total aset harus lebih besar dari nol.`,
    negative: (y: string, f: string) => `${y}: ${f} tidak boleh negatif.`,
    assetSum: (y: string) => `${y}: aset lancar + aset tetap + investasi melebihi total aset.`,
    liabilitySum: (y: string) => `${y}: liabilitas jangka pendek + utang jangka panjang melebihi total liabilitas.`,
  },
} satisfies Record<Lang, unknown>;

export function validateYear(y: YearFigures, label: string, lang: Lang = "en"): string[] {
  const t = VALIDATION[lang];
  const names = fieldLabels(lang);
  const errors: string[] = [];
  for (const k of FIELD_ORDER) {
    if (!Number.isFinite(y[k])) errors.push(t.notNumber(label, names[k]));
  }
  if (errors.length) return errors;
  if (y.revenue <= 0) errors.push(t.revenue(label));
  if (y.totalAssets <= 0) errors.push(t.assets(label));
  const nonNeg: (keyof YearFigures)[] = ["cogs", "receivables", "currentAssets", "ppe", "securities", "depreciation", "sga", "currentLiabilities", "longTermDebt", "totalLiabilities"];
  for (const k of nonNeg) if (y[k] < 0) errors.push(t.negative(label, names[k]));
  if (y.currentAssets + y.ppe + y.securities > y.totalAssets * 1.0001) errors.push(t.assetSum(label));
  if (y.currentLiabilities + y.longTermDebt > y.totalLiabilities * 1.0001) errors.push(t.liabilitySum(label));
  return errors;
}

export const EMPTY_YEAR: YearFigures = {
  revenue: 0, cogs: 0, receivables: 0, currentAssets: 0, ppe: 0, securities: 0, totalAssets: 0, depreciation: 0,
  sga: 0, netIncome: 0, cfo: 0, currentLiabilities: 0, longTermDebt: 0, totalLiabilities: 0, retainedEarnings: 0, ebit: 0,
};

/** Fictional example: fast growth with receivables and accruals racing ahead of cash. */
export const SAMPLE_PREV: YearFigures = {
  revenue: 12_000_000, cogs: 4_800_000, receivables: 1_500_000, currentAssets: 6_000_000, ppe: 2_000_000, securities: 0,
  totalAssets: 9_000_000, depreciation: 400_000, sga: 4_200_000, netIncome: 900_000, cfo: 1_100_000,
  currentLiabilities: 2_500_000, longTermDebt: 1_500_000, totalLiabilities: 4_000_000, retainedEarnings: 2_000_000, ebit: 1_400_000,
};

export const SAMPLE_CUR: YearFigures = {
  revenue: 19_500_000, cogs: 6_900_000, receivables: 4_600_000, currentAssets: 9_800_000, ppe: 2_600_000, securities: 0,
  totalAssets: 15_500_000, depreciation: 300_000, sga: 5_400_000, netIncome: 3_100_000, cfo: 400_000,
  currentLiabilities: 4_200_000, longTermDebt: 3_000_000, totalLiabilities: 7_200_000, retainedEarnings: 5_100_000, ebit: 4_300_000,
};
