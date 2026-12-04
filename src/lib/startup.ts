import type { Lang } from "./lang";

/**
 * Startup financial health analysis.
 * All monetary inputs are monthly figures in the same currency.
 * Percentages are entered as whole numbers (e.g. 8 = 8%).
 */

export type Status = "good" | "warn" | "bad" | "na";

export interface StartupInputs {
  cash: number; // cash on hand
  monthlyRevenue: number; // current monthly revenue (MRR)
  monthlyExpenses: number; // total monthly operating expenses (incl. COGS)
  growthMoM: number; // revenue growth month-over-month, %
  grossMargin: number; // %
  newCustomers: number; // new customers acquired per month
  salesMarketing: number; // monthly sales & marketing spend
  arpa: number; // average revenue per account per month
  churnMonthly: number; // monthly customer churn, %
}

export interface Metric {
  key: string;
  label: string;
  value: number | null; // null = cannot be computed from inputs
  display: "money" | "months" | "ratio" | "pct";
  status: Status;
  benchmark: string;
  explain: string;
}

export interface ProjectionPoint {
  month: number;
  cash: number;
  revenue: number;
}

export interface StartupAnalysis {
  metrics: Metric[];
  netBurn: number; // positive = burning cash; negative = cash-flow positive
  score: number | null; // 0-100 health score
  scoreLabel: string;
  insights: { status: Exclude<Status, "na">; text: string }[];
  projection: ProjectionPoint[];
  projectedZeroCashMonth: number | null; // month index when cash first goes below zero, null if not within horizon
}

export const PROJECTION_MONTHS = 36;

function safeDiv(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  const r = a / b;
  return Number.isFinite(r) ? r : null;
}

/** Higher-is-better tiering. */
function tierHigh(v: number | null, good: number, warn: number): Status {
  if (v === null) return "na";
  if (v >= good) return "good";
  if (v >= warn) return "warn";
  return "bad";
}

/** Lower-is-better tiering. */
function tierLow(v: number | null, good: number, warn: number): Status {
  if (v === null) return "na";
  if (v <= good) return "good";
  if (v <= warn) return "warn";
  return "bad";
}

const FIELD_NAMES: Record<Lang, Record<"cash" | "monthlyRevenue" | "monthlyExpenses" | "newCustomers" | "salesMarketing" | "arpa", string>> = {
  en: {
    cash: "Cash on hand",
    monthlyRevenue: "Monthly revenue",
    monthlyExpenses: "Monthly expenses",
    newCustomers: "New customers",
    salesMarketing: "Sales & marketing spend",
    arpa: "Revenue per account",
  },
  id: {
    cash: "Kas yang dimiliki",
    monthlyRevenue: "Pendapatan bulanan",
    monthlyExpenses: "Biaya bulanan",
    newCustomers: "Pelanggan baru",
    salesMarketing: "Biaya penjualan & pemasaran",
    arpa: "Pendapatan per akun",
  },
};

const VALIDATION = {
  en: {
    notNumber: (l: string) => `${l} must be a number.`,
    negative: (l: string) => `${l} cannot be negative.`,
    growthNaN: "Growth must be a number.",
    growthRange: "Growth must be greater than -100%.",
    marginNaN: "Gross margin must be a number.",
    marginRange: "Gross margin must be between -100% and 100%.",
    churnNaN: "Churn must be a number.",
    churnRange: "Churn must be between 0% and 100%.",
  },
  id: {
    notNumber: (l: string) => `${l} harus berupa angka.`,
    negative: (l: string) => `${l} tidak boleh negatif.`,
    growthNaN: "Pertumbuhan harus berupa angka.",
    growthRange: "Pertumbuhan harus lebih besar dari -100%.",
    marginNaN: "Margin kotor harus berupa angka.",
    marginRange: "Margin kotor harus antara -100% dan 100%.",
    churnNaN: "Churn harus berupa angka.",
    churnRange: "Churn harus antara 0% dan 100%.",
  },
} satisfies Record<Lang, unknown>;

export function validateStartupInputs(i: StartupInputs, lang: Lang = "en"): string[] {
  const errors: string[] = [];
  const t = VALIDATION[lang];
  const names = FIELD_NAMES[lang];
  for (const k of Object.keys(names) as (keyof typeof names)[]) {
    if (!Number.isFinite(i[k])) errors.push(t.notNumber(names[k]));
    else if (i[k] < 0) errors.push(t.negative(names[k]));
  }
  if (!Number.isFinite(i.growthMoM)) errors.push(t.growthNaN);
  else if (i.growthMoM <= -100) errors.push(t.growthRange);
  if (!Number.isFinite(i.grossMargin)) errors.push(t.marginNaN);
  else if (i.grossMargin < -100 || i.grossMargin > 100) errors.push(t.marginRange);
  if (!Number.isFinite(i.churnMonthly)) errors.push(t.churnNaN);
  else if (i.churnMonthly < 0 || i.churnMonthly > 100) errors.push(t.churnRange);
  return errors;
}

const f1 = (n: number) => n.toFixed(1);

const TEXT = {
  en: {
    runway: ["Runway", "≥ 18 mo healthy · 12–18 watch · < 12 raise or cut now"],
    runwayPositive: "Revenue covers expenses, so cash is not being depleted.",
    runwayExplain: "Cash on hand ÷ monthly net burn, assuming burn stays constant.",
    netBurn: ["Net burn / month", "Negative = cash-flow positive"],
    netBurnExplain: "Monthly expenses minus monthly revenue.",
    burnMultiple: ["Burn multiple", "< 1.5× efficient · 1.5–3× watch · > 3× inefficient"],
    burnNoGrowth: "Burning cash while revenue is flat or shrinking — every dollar burned buys no growth.",
    burnExplain: "Net burn ÷ net new annualized revenue. How many dollars you burn to add $1 of ARR.",
    ltvCac: ["LTV : CAC", "≥ 3× healthy · 1–3× watch · < 1× losing money per customer"],
    ltvCacExplain: "Lifetime gross profit per customer ÷ cost to acquire one.",
    cacPayback: ["CAC payback", "≤ 12 mo healthy · 12–24 watch · > 24 slow"],
    cacPaybackExplain: "Months of gross profit needed to recover the cost of acquiring a customer.",
    ruleOf40: ["Rule of 40", "≥ 40% strong · 20–40% watch · < 20% weak"],
    ruleOf40Explain: "Annualized growth % + profit margin %.",
    grossMargin: ["Gross margin", "Software: ≥ 70% healthy · 50–70% watch · < 50% weak"],
    grossMarginExplain: "Share of revenue left after direct costs of delivery.",
    churn: ["Monthly churn", "≤ 2% healthy · 2–5% watch · > 5% leaky"],
    churnExplain: "Share of customers lost each month.",
    score: { none: "Insufficient data", good: "Healthy", warn: "Needs attention", bad: "High risk" },
    cashPositive: "The company is cash-flow positive at current run rate.",
    runwayCritical: (r: number) => `Only ${f1(r)} months of runway. Fundraising typically takes 3–6 months — this is critical.`,
    runwayLow: (r: number) => `Runway of ${f1(r)} months is below the 12-month safety line. Start fundraising or reduce burn now.`,
    runwayWatch: (r: number) => `Runway of ${f1(r)} months — plan the next raise within ~6 months.`,
    runwayGood: (r: number) => `Runway of ${f1(r)} months gives room to execute.`,
    growthSaves: (g: number, h: number) => `If revenue keeps growing ${g}% per month with flat expenses, cash does not run out within ${h} months.`,
    growthExtends: (g: number, m: number) =>
      `With ${g}% monthly growth and flat expenses, cash lasts about ${m} months — longer than the static runway, but only if growth holds.`,
    burnNoRevenue: "Burning cash without adding revenue.",
    burnInefficient: (b: number) => `Burn multiple of ${f1(b)}× is inefficient — growth is too expensive.`,
    ltvBelowOne: "Each new customer is worth less than it costs to acquire — scaling sales will increase losses.",
    ltvSound: (r: number) => `Unit economics are sound: LTV is ${f1(r)}× CAC.`,
    churnHigh: (c: number, yearly: number) =>
      `Losing ${c}% of customers monthly (~${yearly.toFixed(0)}% per year). Fix retention before scaling acquisition.`,
    marginLow: "Gross margin below 50% limits how much growth spending revenue can fund.",
    cacUndefined: "Sales & marketing spend with zero new customers — CAC is undefined. Check the inputs.",
  },
  id: {
    runway: ["Runway", "≥ 18 bln sehat · 12–18 waspada · < 12 galang dana atau pangkas biaya sekarang"],
    runwayPositive: "Pendapatan menutup biaya, jadi kas tidak terkuras.",
    runwayExplain: "Kas ÷ net burn bulanan, dengan asumsi burn tetap.",
    netBurn: ["Net burn / bulan", "Negatif = arus kas positif"],
    netBurnExplain: "Biaya bulanan dikurangi pendapatan bulanan.",
    burnMultiple: ["Burn multiple", "< 1.5× efisien · 1.5–3× waspada · > 3× tidak efisien"],
    burnNoGrowth: "Membakar kas sementara pendapatan stagnan atau turun — setiap dolar yang dibakar tidak menghasilkan pertumbuhan.",
    burnExplain: "Net burn ÷ pendapatan tahunan baru bersih. Berapa dolar dibakar untuk menambah $1 ARR.",
    ltvCac: ["LTV : CAC", "≥ 3× sehat · 1–3× waspada · < 1× rugi per pelanggan"],
    ltvCacExplain: "Laba kotor seumur hidup per pelanggan ÷ biaya mendapatkan satu pelanggan.",
    cacPayback: ["Payback CAC", "≤ 12 bln sehat · 12–24 waspada · > 24 lambat"],
    cacPaybackExplain: "Jumlah bulan laba kotor yang dibutuhkan untuk menutup biaya akuisisi satu pelanggan.",
    ruleOf40: ["Rule of 40", "≥ 40% kuat · 20–40% waspada · < 20% lemah"],
    ruleOf40Explain: "Pertumbuhan tahunan % + margin laba %.",
    grossMargin: ["Margin kotor", "Software: ≥ 70% sehat · 50–70% waspada · < 50% lemah"],
    grossMarginExplain: "Porsi pendapatan yang tersisa setelah biaya langsung.",
    churn: ["Churn bulanan", "≤ 2% sehat · 2–5% waspada · > 5% bocor"],
    churnExplain: "Porsi pelanggan yang hilang setiap bulan.",
    score: { none: "Data belum cukup", good: "Sehat", warn: "Perlu perhatian", bad: "Risiko tinggi" },
    cashPositive: "Perusahaan sudah arus kas positif pada laju saat ini.",
    runwayCritical: (r: number) => `Runway hanya ${f1(r)} bulan. Penggalangan dana biasanya butuh 3–6 bulan — ini kritis.`,
    runwayLow: (r: number) => `Runway ${f1(r)} bulan berada di bawah batas aman 12 bulan. Mulai galang dana atau kurangi burn sekarang.`,
    runwayWatch: (r: number) => `Runway ${f1(r)} bulan — rencanakan penggalangan dana berikutnya dalam ~6 bulan.`,
    runwayGood: (r: number) => `Runway ${f1(r)} bulan memberi ruang untuk eksekusi.`,
    growthSaves: (g: number, h: number) => `Jika pendapatan terus tumbuh ${g}% per bulan dan biaya tetap, kas tidak habis dalam ${h} bulan.`,
    growthExtends: (g: number, m: number) =>
      `Dengan pertumbuhan ${g}% per bulan dan biaya tetap, kas bertahan sekitar ${m} bulan — lebih lama dari runway statis, tapi hanya jika pertumbuhan terjaga.`,
    burnNoRevenue: "Membakar kas tanpa menambah pendapatan.",
    burnInefficient: (b: number) => `Burn multiple ${f1(b)}× tidak efisien — pertumbuhan terlalu mahal.`,
    ltvBelowOne: "Nilai setiap pelanggan baru lebih kecil dari biaya mendapatkannya — memperbesar penjualan justru menambah rugi.",
    ltvSound: (r: number) => `Unit economics sehat: LTV ${f1(r)}× CAC.`,
    churnHigh: (c: number, yearly: number) =>
      `Kehilangan ${c}% pelanggan per bulan (~${yearly.toFixed(0)}% per tahun). Perbaiki retensi sebelum memperbesar akuisisi.`,
    marginLow: "Margin kotor di bawah 50% membatasi seberapa besar belanja pertumbuhan yang bisa didanai pendapatan.",
    cacUndefined: "Ada biaya penjualan & pemasaran tetapi nol pelanggan baru — CAC tidak terdefinisi. Periksa input.",
  },
} satisfies Record<Lang, unknown>;

export function analyzeStartup(i: StartupInputs, lang: Lang = "en"): StartupAnalysis {
  const t = TEXT[lang];
  const g = i.growthMoM / 100;
  const gm = i.grossMargin / 100;
  const churn = i.churnMonthly / 100;

  const netBurn = i.monthlyExpenses - i.monthlyRevenue;
  const runway = netBurn > 0 ? i.cash / netBurn : Infinity;

  // Net new MRR this month, implied by MoM growth: MRR - MRR/(1+g)
  const netNewMRR = i.monthlyRevenue > 0 ? i.monthlyRevenue - i.monthlyRevenue / (1 + g) : 0;
  // Burn multiple = net burn / net new ARR (both over the same month)
  let burnMultiple: number | null = null;
  let burnMultipleStatus: Status = "na";
  if (netBurn <= 0) {
    burnMultiple = 0;
    burnMultipleStatus = "good";
  } else if (netNewMRR > 0) {
    burnMultiple = netBurn / (netNewMRR * 12);
    burnMultipleStatus = tierLow(burnMultiple, 1.5, 3);
  } else {
    burnMultipleStatus = "bad"; // burning cash with no net new revenue
  }

  const cac = safeDiv(i.salesMarketing, i.newCustomers);
  const monthlyGrossProfitPerAccount = i.arpa * gm;
  const ltv = churn > 0 && monthlyGrossProfitPerAccount > 0 ? monthlyGrossProfitPerAccount / churn : null;
  const ltvCac = ltv !== null && cac !== null && cac > 0 ? ltv / cac : null;
  const cacPayback =
    cac !== null && monthlyGrossProfitPerAccount > 0 ? cac / monthlyGrossProfitPerAccount : null;

  const annualGrowthPct = (Math.pow(1 + g, 12) - 1) * 100;
  const profitMarginPct = i.monthlyRevenue > 0 ? ((i.monthlyRevenue - i.monthlyExpenses) / i.monthlyRevenue) * 100 : null;
  const ruleOf40 = profitMarginPct !== null ? annualGrowthPct + profitMarginPct : null;

  const metrics: Metric[] = [
    {
      key: "runway",
      label: t.runway[0],
      value: runway,
      display: "months",
      status: netBurn <= 0 ? "good" : tierHigh(runway, 18, 12),
      benchmark: t.runway[1],
      explain: netBurn <= 0 ? t.runwayPositive : t.runwayExplain,
    },
    {
      key: "netBurn",
      label: t.netBurn[0],
      value: netBurn,
      display: "money",
      status: netBurn <= 0 ? "good" : "na",
      benchmark: t.netBurn[1],
      explain: t.netBurnExplain,
    },
    {
      key: "burnMultiple",
      label: t.burnMultiple[0],
      value: burnMultiple,
      display: "ratio",
      status: burnMultipleStatus,
      benchmark: t.burnMultiple[1],
      explain: netBurn > 0 && netNewMRR <= 0 ? t.burnNoGrowth : t.burnExplain,
    },
    {
      key: "ltvCac",
      label: t.ltvCac[0],
      value: ltvCac,
      display: "ratio",
      status: tierHigh(ltvCac, 3, 1),
      benchmark: t.ltvCac[1],
      explain: t.ltvCacExplain,
    },
    {
      key: "cacPayback",
      label: t.cacPayback[0],
      value: cacPayback,
      display: "months",
      status: tierLow(cacPayback, 12, 24),
      benchmark: t.cacPayback[1],
      explain: t.cacPaybackExplain,
    },
    {
      key: "ruleOf40",
      label: t.ruleOf40[0],
      value: ruleOf40,
      display: "pct",
      status: tierHigh(ruleOf40, 40, 20),
      benchmark: t.ruleOf40[1],
      explain: t.ruleOf40Explain,
    },
    {
      key: "grossMargin",
      label: t.grossMargin[0],
      value: i.grossMargin,
      display: "pct",
      status: tierHigh(i.grossMargin, 70, 50),
      benchmark: t.grossMargin[1],
      explain: t.grossMarginExplain,
    },
    {
      key: "churn",
      label: t.churn[0],
      value: i.churnMonthly,
      display: "pct",
      status: tierLow(i.churnMonthly, 2, 5),
      benchmark: t.churn[1],
      explain: t.churnExplain,
    },
  ];

  // Health score: weighted average over computable, scored metrics.
  const weights: Record<string, number> = {
    runway: 3,
    burnMultiple: 2,
    ltvCac: 2,
    cacPayback: 1,
    ruleOf40: 2,
    grossMargin: 1,
    churn: 1,
  };
  const points: Record<Exclude<Status, "na">, number> = { good: 100, warn: 55, bad: 10 };
  let wSum = 0;
  let pSum = 0;
  for (const m of metrics) {
    const w = weights[m.key];
    if (!w || m.status === "na") continue;
    wSum += w;
    pSum += w * points[m.status];
  }
  let score = wSum > 0 ? Math.round(pSum / wSum) : null;
  // A cash crisis dominates everything else: under 6 months of runway is high risk regardless of unit economics.
  if (score !== null && netBurn > 0 && runway < 6) score = Math.min(score, 35);
  const scoreLabel = score === null ? t.score.none : score >= 75 ? t.score.good : score >= 50 ? t.score.warn : t.score.bad;

  // Cash projection: revenue compounds at g, expenses constant.
  const projection: ProjectionPoint[] = [{ month: 0, cash: i.cash, revenue: i.monthlyRevenue }];
  let cash = i.cash;
  let revenue = i.monthlyRevenue;
  let projectedZeroCashMonth: number | null = null;
  for (let m = 1; m <= PROJECTION_MONTHS; m++) {
    revenue = revenue * (1 + g);
    cash = cash + revenue - i.monthlyExpenses;
    projection.push({ month: m, cash, revenue });
    if (projectedZeroCashMonth === null && cash < 0) projectedZeroCashMonth = m;
  }

  const insights: StartupAnalysis["insights"] = [];
  if (netBurn <= 0) {
    insights.push({ status: "good", text: t.cashPositive });
  } else if (runway < 6) {
    insights.push({ status: "bad", text: t.runwayCritical(runway) });
  } else if (runway < 12) {
    insights.push({ status: "bad", text: t.runwayLow(runway) });
  } else if (runway < 18) {
    insights.push({ status: "warn", text: t.runwayWatch(runway) });
  } else {
    insights.push({ status: "good", text: t.runwayGood(runway) });
  }
  if (netBurn > 0 && Number.isFinite(runway)) {
    if (projectedZeroCashMonth === null) {
      insights.push({ status: "good", text: t.growthSaves(i.growthMoM, PROJECTION_MONTHS) });
    } else if (projectedZeroCashMonth > Math.ceil(runway)) {
      insights.push({ status: "warn", text: t.growthExtends(i.growthMoM, projectedZeroCashMonth) });
    }
  }
  if (burnMultipleStatus === "bad") {
    insights.push({ status: "bad", text: burnMultiple === null ? t.burnNoRevenue : t.burnInefficient(burnMultiple) });
  }
  if (ltvCac !== null && ltvCac < 1) {
    insights.push({ status: "bad", text: t.ltvBelowOne });
  } else if (ltvCac !== null && ltvCac >= 3) {
    insights.push({ status: "good", text: t.ltvSound(ltvCac) });
  }
  if (i.churnMonthly > 5) {
    insights.push({ status: "bad", text: t.churnHigh(i.churnMonthly, (1 - Math.pow(1 - churn, 12)) * 100) });
  }
  if (i.grossMargin < 50) {
    insights.push({ status: "warn", text: t.marginLow });
  }
  if (cac === null && i.salesMarketing > 0) {
    insights.push({ status: "warn", text: t.cacUndefined });
  }

  return { metrics, netBurn, score, scoreLabel, insights, projection, projectedZeroCashMonth };
}

export const SAMPLE_STARTUP: StartupInputs = {
  cash: 2_400_000,
  monthlyRevenue: 85_000,
  monthlyExpenses: 230_000,
  growthMoM: 6,
  grossMargin: 72,
  newCustomers: 40,
  salesMarketing: 70_000,
  arpa: 450,
  churnMonthly: 2.5,
};
