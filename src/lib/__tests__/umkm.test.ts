import { describe, expect, it } from "vitest";
import { ACCOUNTING_CASES, LEGAL_CASES, MANAGEMENT_CASES, RED_FLAGS, TEST_CASES } from "../../data/dataset";
import { analyzeUmkm, kasZone, marginZone, overallStatus, piutangZone, utangZone, validateUmkm, type UmkmInput } from "../umkm";

const byCode = (code: string) => {
  const w = TEST_CASES.find((c) => c.code === code)!;
  return analyzeUmkm(w);
};

describe("the 30 test cases of the group's dataset (sheet Uji_W)", () => {
  it.each(TEST_CASES.map((w) => [w.code, w.label, w] as const))("%s is %s", (_code, label, w) => {
    expect(analyzeUmkm(w).status).toBe(label.toLowerCase());
  });

  it("covers W01 to W30", () => {
    expect(TEST_CASES.map((w) => w.code)).toEqual(Array.from({ length: 30 }, (_, i) => `W${String(i + 1).padStart(2, "0")}`));
  });
});

describe("zone boundaries fall in the healthier zone", () => {
  it("margin", () => {
    expect(marginZone(0.03)).toBe("sehat");
    expect(marginZone(0.1)).toBe("sehat");
    expect(marginZone(0.15)).toBe("waspada");
    expect(marginZone(0.150001)).toBe("berisiko");
    expect(marginZone(0.1500001)).toBe("waspada"); // ROUND(x, 6), as in the sheet
    expect(marginZone(0)).toBe("waspada");
    expect(marginZone(-0.0001)).toBe("berisiko");
  });
  it("receivables, cash, debt", () => {
    expect(piutangZone(0.05)).toBe("sehat");
    expect(piutangZone(0.15)).toBe("waspada");
    expect(piutangZone(0.16)).toBe("berisiko");
    expect(kasZone(0.9)).toBe("sehat");
    expect(kasZone(0.3)).toBe("waspada");
    expect(kasZone(0.29)).toBe("berisiko");
    expect(kasZone(null)).toBe("na");
    expect(utangZone(0.3)).toBe("sehat");
    expect(utangZone(0.6)).toBe("waspada");
    expect(utangZone(0.61)).toBe("berisiko");
  });
  it("W21 sits exactly on every Sehat boundary", () => {
    const r = byCode("W21");
    expect(r.indicators.map((i) => i.zone)).toEqual(["sehat", "sehat", "sehat", "sehat"]);
  });
});

describe("status rule", () => {
  it("one Berisiko alone is Waspada, two are Berisiko", () => {
    expect(overallStatus(["berisiko", "sehat", "sehat", "sehat"])).toBe("waspada");
    expect(overallStatus(["berisiko", "berisiko", "sehat", "sehat"])).toBe("berisiko");
    expect(overallStatus(["sehat", "sehat", "na", "sehat"])).toBe("sehat");
    expect(byCode("W23").berisiko).toBe(1);
    expect(byCode("W24").status).toBe("waspada");
  });
  it("cash/profit is not computed at zero profit (W25)", () => {
    const r = byCode("W25");
    expect(r.indicators.find((i) => i.key === "kas")).toEqual({ key: "kas", value: null, zone: "na" });
    expect(r.flags).toContain("RF07");
  });
});

describe("red flags", () => {
  it("W27 (false positive check) gets no red flag", () => {
    expect(byCode("W27").flags).toEqual([]);
  });
  it("W18: profit but negative cash", () => {
    expect(byCode("W18").flags).toEqual(expect.arrayContaining(["RF01", "RF04", "RF06"]));
  });
  it("W20: a loss with negative cash", () => {
    expect(byCode("W20").flags).toEqual(expect.arrayContaining(["RF04", "RF05", "RF06"]));
  });
  it("W26: high margin, low cash", () => {
    expect(byCode("W26").flags).toEqual(["RF01", "RF03"]);
  });
  it("manual flags are added only when answered yes", () => {
    const w = TEST_CASES[0];
    expect(analyzeUmkm(w).flags).toEqual([]);
    expect(analyzeUmkm(w, ["RF09", "RF10"]).flags).toEqual(["RF09", "RF10"]);
  });
});

describe("decisions point at cases that exist", () => {
  const codes = new Set([...ACCOUNTING_CASES, ...LEGAL_CASES, ...MANAGEMENT_CASES].map((c) => c.code));
  it.each(TEST_CASES.map((w) => [w.code, w] as const))("%s", (_c, w) => {
    const d = analyzeUmkm(w, ["RF08", "RF09", "RF10", "RF11", "RF12"]).decisions;
    for (const c of [...d.accounting, ...d.legal, ...d.management]) expect(codes.has(c), c).toBe(true);
  });
  it("a negative-cash case reviews H17 (negative cash is not automatically embezzlement)", () => {
    expect(byCode("W18").decisions.legal).toContain("H17");
  });
  it("a healthy case with no flags gets growth actions and no legal review", () => {
    const d = byCode("W02").decisions;
    expect(d.legal).toEqual([]);
    expect(d.management).toEqual(["M1", "M14"]);
  });
  it("every red flag in the sheet is one Fivisor knows", () => {
    expect(RED_FLAGS.map((r) => r.code)).toEqual(["RF01", "RF02", "RF03", "RF04", "RF05", "RF06", "RF07", "RF08", "RF09", "RF10", "RF11", "RF12"]);
  });
});

describe("validation", () => {
  const labels = { pendapatan: "Revenue", biaya: "Costs", kas: "Cash", piutang: "Receivables", utang: "Debt" };
  const msg = { number: (f: string) => `${f} nan`, positive: (f: string) => `${f} pos`, nonNegative: (f: string) => `${f} neg` };
  const ok: UmkmInput = { pendapatan: 100, biaya: 90, kas: -5, piutang: 0, utang: 0 };
  it("accepts negative cash", () => expect(validateUmkm(ok, labels, msg)).toEqual([]));
  it("rejects zero revenue and negative costs", () => {
    expect(validateUmkm({ ...ok, pendapatan: 0, biaya: -1 }, labels, msg)).toEqual(["Revenue pos", "Costs neg"]);
    expect(validateUmkm({ ...ok, kas: Number.NaN }, labels, msg)).toEqual(["Cash nan"]);
  });
});
