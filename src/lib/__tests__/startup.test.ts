import { describe, expect, it } from "vitest";
import { analyzeStartup, SAMPLE_STARTUP, validateStartupInputs, type StartupInputs } from "../startup";

const base: StartupInputs = {
  cash: 1_200_000,
  monthlyRevenue: 50_000,
  monthlyExpenses: 150_000,
  growthMoM: 10,
  grossMargin: 80,
  newCustomers: 20,
  salesMarketing: 20_000,
  arpa: 500,
  churnMonthly: 2,
};

const metric = (a: ReturnType<typeof analyzeStartup>, key: string) => a.metrics.find((m) => m.key === key)!;

describe("analyzeStartup", () => {
  it("computes core unit economics", () => {
    const a = analyzeStartup(base);
    expect(a.netBurn).toBe(100_000);
    expect(metric(a, "runway").value).toBeCloseTo(12, 10);
    // CAC = 20000/20 = 1000; monthly GP/account = 400; LTV = 400/0.02 = 20000
    expect(metric(a, "ltvCac").value).toBeCloseTo(20, 10);
    expect(metric(a, "cacPayback").value).toBeCloseTo(2.5, 10);
    // net new MRR = 50000 - 50000/1.1 = 4545.45; burn multiple = 100000 / (4545.45*12) = 1.8333
    expect(metric(a, "burnMultiple").value).toBeCloseTo(1.8333, 3);
    // Rule of 40 = ((1.1^12 - 1)*100) + (-200) = 213.84 - 200
    expect(metric(a, "ruleOf40").value).toBeCloseTo((Math.pow(1.1, 12) - 1) * 100 - 200, 6);
    expect(metric(a, "runway").status).toBe("warn");
  });

  it("treats cash-flow positive companies as unlimited runway", () => {
    const a = analyzeStartup({ ...base, monthlyRevenue: 200_000 });
    expect(a.netBurn).toBe(-50_000);
    expect(metric(a, "runway").value).toBe(Infinity);
    expect(metric(a, "runway").status).toBe("good");
    expect(metric(a, "burnMultiple").status).toBe("good");
    expect(a.projectedZeroCashMonth).toBeNull();
  });

  it("flags burning cash with no growth", () => {
    const a = analyzeStartup({ ...base, growthMoM: 0 });
    expect(metric(a, "burnMultiple").value).toBeNull();
    expect(metric(a, "burnMultiple").status).toBe("bad");
    expect(a.projectedZeroCashMonth).toBe(13); // 1.2M / 100k = 12 months, below zero in month 13
  });

  it("handles zero customers / zero churn without NaN", () => {
    const a = analyzeStartup({ ...base, newCustomers: 0, churnMonthly: 0 });
    for (const m of a.metrics) {
      if (m.value !== null) expect(Number.isNaN(m.value)).toBe(false);
    }
    expect(metric(a, "ltvCac").value).toBeNull();
    expect(metric(a, "cacPayback").value).toBeNull();
    expect(a.score).not.toBeNull();
  });

  it("handles pre-revenue companies", () => {
    const a = analyzeStartup({ ...base, monthlyRevenue: 0, growthMoM: 0 });
    expect(metric(a, "ruleOf40").value).toBeNull();
    expect(metric(a, "runway").value).toBeCloseTo(8, 10);
    expect(metric(a, "runway").status).toBe("bad");
  });

  it("caps the score when runway is critical (< 6 months)", () => {
    const healthy = analyzeStartup({ ...base, cash: 3_000_000 });
    const critical = analyzeStartup({ ...base, cash: 400_000 }); // 4 months
    expect(healthy.score!).toBeGreaterThan(35);
    expect(critical.score).toBeLessThanOrEqual(35);
    expect(critical.scoreLabel).toBe("High risk");
  });

  it("produces a 36-month projection and score for the sample", () => {
    const a = analyzeStartup(SAMPLE_STARTUP);
    expect(a.projection).toHaveLength(37);
    expect(a.score).toBeGreaterThanOrEqual(0);
    expect(a.score).toBeLessThanOrEqual(100);
  });
});

describe("validateStartupInputs", () => {
  it("accepts valid inputs", () => {
    expect(validateStartupInputs(base)).toEqual([]);
  });
  it("rejects invalid inputs", () => {
    const errs = validateStartupInputs({ ...base, cash: -1, churnMonthly: 120, growthMoM: -100, arpa: Number.NaN });
    expect(errs).toHaveLength(4);
  });
});
