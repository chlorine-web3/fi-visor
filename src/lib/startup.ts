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

export function validateStartupInputs(i: StartupInputs): string[] {
  const errors: string[] = [];
  const nonNeg: [keyof StartupInputs, string][] = [
    ["cash", "Cash on hand"],
    ["monthlyRevenue", "Monthly revenue"],
    ["monthlyExpenses", "Monthly expenses"],
    ["newCustomers", "New customers"],
    ["salesMarketing", "Sales & marketing spend"],
    ["arpa", "Revenue per account"],
  ];
  for (const [k, label] of nonNeg) {
    if (!Number.isFinite(i[k])) errors.push(`${label} must be a number.`);
    else if (i[k] < 0) errors.push(`${label} cannot be negative.`);
  }
  if (!Number.isFinite(i.growthMoM)) errors.push("Growth must be a number.");
  else if (i.growthMoM <= -100) errors.push("Growth must be greater than -100%.");
  if (!Number.isFinite(i.grossMargin)) errors.push("Gross margin must be a number.");
  else if (i.grossMargin < -100 || i.grossMargin > 100) errors.push("Gross margin must be between -100% and 100%.");
  if (!Number.isFinite(i.churnMonthly)) errors.push("Churn must be a number.");
  else if (i.churnMonthly < 0 || i.churnMonthly > 100) errors.push("Churn must be between 0% and 100%.");
  return errors;
}

export function analyzeStartup(i: StartupInputs): StartupAnalysis {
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
      label: "Runway",
      value: runway,
      display: "months",
      status: netBurn <= 0 ? "good" : tierHigh(runway, 18, 12),
      benchmark: "≥ 18 mo healthy · 12–18 watch · < 12 raise or cut now",
      explain:
        netBurn <= 0
          ? "Revenue covers expenses, so cash is not being depleted."
          : "Cash on hand ÷ monthly net burn, assuming burn stays constant.",
    },
    {
      key: "netBurn",
      label: "Net burn / month",
      value: netBurn,
      display: "money",
      status: netBurn <= 0 ? "good" : "na",
      benchmark: "Negative = cash-flow positive",
      explain: "Monthly expenses minus monthly revenue.",
    },
    {
      key: "burnMultiple",
      label: "Burn multiple",
      value: burnMultiple,
      display: "ratio",
      status: burnMultipleStatus,
      benchmark: "< 1.5× efficient · 1.5–3× watch · > 3× inefficient",
      explain:
        netBurn > 0 && netNewMRR <= 0
          ? "Burning cash while revenue is flat or shrinking — every dollar burned buys no growth."
          : "Net burn ÷ net new annualized revenue. How many dollars you burn to add $1 of ARR.",
    },
    {
      key: "ltvCac",
      label: "LTV : CAC",
      value: ltvCac,
      display: "ratio",
      status: tierHigh(ltvCac, 3, 1),
      benchmark: "≥ 3× healthy · 1–3× watch · < 1× losing money per customer",
      explain: "Lifetime gross profit per customer ÷ cost to acquire one.",
    },
    {
      key: "cacPayback",
      label: "CAC payback",
      value: cacPayback,
      display: "months",
      status: tierLow(cacPayback, 12, 24),
      benchmark: "≤ 12 mo healthy · 12–24 watch · > 24 slow",
      explain: "Months of gross profit needed to recover the cost of acquiring a customer.",
    },
    {
      key: "ruleOf40",
      label: "Rule of 40",
      value: ruleOf40,
      display: "pct",
      status: tierHigh(ruleOf40, 40, 20),
      benchmark: "≥ 40% strong · 20–40% watch · < 20% weak",
      explain: "Annualized growth % + profit margin %.",
    },
    {
      key: "grossMargin",
      label: "Gross margin",
      value: i.grossMargin,
      display: "pct",
      status: tierHigh(i.grossMargin, 70, 50),
      benchmark: "Software: ≥ 70% healthy · 50–70% watch · < 50% weak",
      explain: "Share of revenue left after direct costs of delivery.",
    },
    {
      key: "churn",
      label: "Monthly churn",
      value: i.churnMonthly,
      display: "pct",
      status: tierLow(i.churnMonthly, 2, 5),
      benchmark: "≤ 2% healthy · 2–5% watch · > 5% leaky",
      explain: "Share of customers lost each month.",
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
  const scoreLabel =
    score === null ? "Insufficient data" : score >= 75 ? "Healthy" : score >= 50 ? "Needs attention" : "High risk";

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
    insights.push({ status: "good", text: "The company is cash-flow positive at current run rate." });
  } else if (runway < 6) {
    insights.push({ status: "bad", text: `Only ${runway.toFixed(1)} months of runway. Fundraising typically takes 3–6 months — this is critical.` });
  } else if (runway < 12) {
    insights.push({ status: "bad", text: `Runway of ${runway.toFixed(1)} months is below the 12-month safety line. Start fundraising or reduce burn now.` });
  } else if (runway < 18) {
    insights.push({ status: "warn", text: `Runway of ${runway.toFixed(1)} months — plan the next raise within ~6 months.` });
  } else {
    insights.push({ status: "good", text: `Runway of ${runway.toFixed(1)} months gives room to execute.` });
  }
  if (netBurn > 0 && Number.isFinite(runway)) {
    if (projectedZeroCashMonth === null) {
      insights.push({ status: "good", text: `If revenue keeps growing ${i.growthMoM}% per month with flat expenses, cash does not run out within ${PROJECTION_MONTHS} months.` });
    } else if (projectedZeroCashMonth > Math.ceil(runway)) {
      insights.push({ status: "warn", text: `With ${i.growthMoM}% monthly growth and flat expenses, cash lasts about ${projectedZeroCashMonth} months — longer than the static runway, but only if growth holds.` });
    }
  }
  if (burnMultipleStatus === "bad") {
    insights.push({ status: "bad", text: burnMultiple === null ? "Burning cash without adding revenue." : `Burn multiple of ${burnMultiple.toFixed(1)}× is inefficient — growth is too expensive.` });
  }
  if (ltvCac !== null && ltvCac < 1) {
    insights.push({ status: "bad", text: "Each new customer is worth less than it costs to acquire — scaling sales will increase losses." });
  } else if (ltvCac !== null && ltvCac >= 3) {
    insights.push({ status: "good", text: `Unit economics are sound: LTV is ${ltvCac.toFixed(1)}× CAC.` });
  }
  if (i.churnMonthly > 5) {
    insights.push({ status: "bad", text: `Losing ${i.churnMonthly}% of customers monthly (~${((1 - Math.pow(1 - churn, 12)) * 100).toFixed(0)}% per year). Fix retention before scaling acquisition.` });
  }
  if (i.grossMargin < 50) {
    insights.push({ status: "warn", text: "Gross margin below 50% limits how much growth spending revenue can fund." });
  }
  if (cac === null && i.salesMarketing > 0) {
    insights.push({ status: "warn", text: "Sales & marketing spend with zero new customers — CAC is undefined. Check the inputs." });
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
