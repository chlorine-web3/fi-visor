import { describe, expect, it } from "vitest";
import { altmanZ2, beneish, SAMPLE_CUR, SAMPLE_PREV, statementRedFlags, validateYear, type YearFigures } from "../statements";

const year: YearFigures = {
  revenue: 1000, cogs: 400, receivables: 100, currentAssets: 500, ppe: 300, securities: 0, totalAssets: 1000,
  depreciation: 50, sga: 200, netIncome: 100, cfo: 100, currentLiabilities: 200, longTermDebt: 100,
  totalLiabilities: 400, retainedEarnings: 300, ebit: 150,
};

describe("beneish", () => {
  it("identical years with cash-backed earnings give the neutral score of -2.48", () => {
    const r = beneish(year, year);
    for (const i of r.indices) {
      if (i.key === "TATA") expect(i.value).toBe(0);
      else expect(i.value).toBeCloseTo(1, 12);
    }
    expect(r.mScore).toBeCloseTo(-2.48, 10);
    expect(r.zone).toBe("unlikely");
    expect(r.fallbacks).toEqual([]);
  });

  it("computes individual indices", () => {
    const cur = { ...year, revenue: 2000, receivables: 400, netIncome: 300, cfo: 100 };
    const r = beneish(cur, year);
    const v = (k: string) => r.indices.find((i) => i.key === k)!.value!;
    expect(v("SGI")).toBeCloseTo(2, 12);
    expect(v("DSRI")).toBeCloseTo((400 / 2000) / (100 / 1000), 12);
    expect(v("TATA")).toBeCloseTo(0.2, 12);
  });

  it("uses neutral fallbacks when an index cannot be computed", () => {
    const prev = { ...year, receivables: 0 };
    const r = beneish(year, prev);
    expect(r.fallbacks).toContain("DSRI");
    expect(Number.isFinite(r.mScore)).toBe(true);
  });

  it("classifies the sample company as a likely manipulator", () => {
    const r = beneish(SAMPLE_CUR, SAMPLE_PREV);
    expect(r.mScore).toBeGreaterThan(-1.78);
    expect(r.zone).toBe("likely");
  });
});

describe("altmanZ2", () => {
  it("matches a hand calculation", () => {
    const r = altmanZ2(year);
    // x1 = 0.3, x2 = 0.3, x3 = 0.15, x4 = 600/400 = 1.5
    expect(r.z).toBeCloseTo(6.56 * 0.3 + 3.26 * 0.3 + 6.72 * 0.15 + 1.05 * 1.5, 12);
    expect(r.zone).toBe("safe");
  });
  it("returns na when liabilities are zero", () => {
    expect(altmanZ2({ ...year, totalLiabilities: 0 }).zone).toBe("na");
  });
  it("detects distress", () => {
    expect(altmanZ2({ ...year, currentAssets: 100, currentLiabilities: 300, retainedEarnings: -500, ebit: -100, totalLiabilities: 900 }).zone).toBe("distress");
  });
});

describe("statementRedFlags", () => {
  it("flags the sample's cash/receivables divergence", () => {
    const flags = statementRedFlags(SAMPLE_CUR, SAMPLE_PREV).map((f) => f.text);
    expect(flags.some((t) => t.includes("Receivables grew"))).toBe(true);
    expect(flags.some((t) => t.includes("less than half"))).toBe(true);
  });
  it("is quiet for a stable company", () => {
    expect(statementRedFlags(year, year)).toEqual([]);
  });
});

describe("validateYear", () => {
  it("accepts consistent figures", () => {
    expect(validateYear(year, "Y")).toEqual([]);
  });
  it("rejects inconsistent figures", () => {
    const errs = validateYear({ ...year, revenue: 0, currentAssets: 900 }, "Y");
    expect(errs.length).toBe(2);
  });
});
