import { describe, expect, it } from "vitest";
import Papa from "papaparse";
import {
  BENFORD_EXPECTED,
  benfordFirstDigit,
  buildTransactions,
  detectDateOrder,
  firstDigit,
  flaggedToCsv,
  generateSampleCsv,
  guessMapping,
  parseAmount,
  parseDate,
  scanTransactions,
  type Transaction,
} from "../fraud";

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

describe("parseAmount", () => {
  it.each([
    ["1234.56", 1234.56],
    ["$1,234.56", 1234.56],
    ["(1,234.56)", -1234.56],
    ["-$50", -50],
    ["$-50", -50],
    ["1234-", -1234],
    ["USD 2,000", 2000],
    ["€1.234,56", 1234.56],
    ["1234,56", 1234.56],
    ["1,234", 1234],
    [" 42 ", 42],
    ["+7.5", 7.5],
    [".5", 0.5],
  ])("%s → %d", (input, expected) => {
    expect(parseAmount(input)).toBeCloseTo(expected, 10);
  });

  it.each(["", "abc", "N/A", "1.2.3", "--"])("rejects %j", (input) => {
    expect(parseAmount(input)).toBeNull();
  });

  it("accepts finite numbers and rejects NaN", () => {
    expect(parseAmount(12)).toBe(12);
    expect(parseAmount(Number.NaN)).toBeNull();
    expect(parseAmount(null)).toBeNull();
  });
});

describe("parseDate", () => {
  it("parses ISO and year-first dates", () => {
    expect(iso(parseDate("2026-03-15"))).toBe("2026-03-15");
    expect(iso(parseDate("2026/3/5"))).toBe("2026-03-05");
    expect(iso(parseDate("2026-03-15T23:59:00Z"))).toBe("2026-03-15");
  });
  it("respects month/day order", () => {
    expect(iso(parseDate("03/04/2026", "MDY"))).toBe("2026-03-04");
    expect(iso(parseDate("03/04/2026", "DMY"))).toBe("2026-04-03");
    expect(iso(parseDate("3/4/26", "MDY"))).toBe("2026-03-04");
  });
  it("parses textual months", () => {
    expect(iso(parseDate("15 Mar 2026"))).toBe("2026-03-15");
    expect(iso(parseDate("March 5, 2026"))).toBe("2026-03-05");
  });
  it("rejects impossible dates", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("13/13/2026")).toBeNull();
    expect(parseDate("hello")).toBeNull();
  });
  it("detects day-first columns", () => {
    expect(detectDateOrder(["01/02/2026", "25/02/2026", "03/03/2026"])).toBe("DMY");
    expect(detectDateOrder(["01/02/2026", "02/25/2026"])).toBe("MDY");
    expect(detectDateOrder(["01/02/2026"])).toBe("MDY");
  });
});

describe("guessMapping", () => {
  it("finds common column names", () => {
    expect(guessMapping(["Posted Date", "Payee", "Amount ($)", "Invoice No"])).toEqual({
      amount: "Amount ($)",
      date: "Posted Date",
      vendor: "Payee",
      ref: "Invoice No",
    });
  });
  it("leaves missing columns empty", () => {
    expect(guessMapping(["amount"])).toEqual({ amount: "amount", date: "", vendor: "", ref: "" });
  });
});

describe("Benford", () => {
  it("expected proportions sum to 1", () => {
    expect(BENFORD_EXPECTED.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(BENFORD_EXPECTED[0]).toBeCloseTo(0.30103, 5);
  });

  it("extracts first significant digit", () => {
    expect(firstDigit(1234)).toBe(1);
    expect(firstDigit(-987)).toBe(9);
    expect(firstDigit(0.0042)).toBe(4);
    expect(firstDigit(100)).toBe(1);
    expect(firstDigit(0)).toBeNull();
  });

  it("finds close conformity for an exact Benford sample", () => {
    const amounts: number[] = [];
    // 10,000 amounts whose first digits match Benford proportions exactly (rounded)
    BENFORD_EXPECTED.forEach((p, i) => {
      const count = Math.round(p * 10000);
      for (let k = 0; k < count; k++) amounts.push((i + 1) * 100 + (k % 100));
    });
    const r = benfordFirstDigit(amounts);
    expect(r.conformity).toBe("close");
    expect(r.chiSquareSignificant).toBe(false);
  });

  it("flags uniform first digits as nonconforming", () => {
    const amounts: number[] = [];
    for (let d = 1; d <= 9; d++) for (let k = 0; k < 200; k++) amounts.push(d * 1000 + k);
    const r = benfordFirstDigit(amounts);
    expect(r.n).toBe(1800);
    expect(r.conformity).toBe("nonconformity");
    expect(r.chiSquareSignificant).toBe(true);
  });

  it("excludes amounts below 10 and reports insufficient samples", () => {
    const r = benfordFirstDigit([1, 2, 3, 5, 15, 25]);
    expect(r.n).toBe(2);
    expect(r.conformity).toBe("insufficient");
  });
});

function tx(row: number, amount: number, date: string | null, vendor = "", ref = ""): Transaction {
  return { row, amount, date: date ? parseDate(date) : null, vendor, ref, raw: {} };
}

describe("scanTransactions", () => {
  it("flags duplicates, reused refs, thresholds, rounds and weekends", () => {
    const txs = [
      tx(1, 120.5, "2026-03-02", "A", "R1"),
      tx(2, 120.5, "2026-03-02", "A", "R2"), // duplicate of 1
      tx(3, 9_900, "2026-03-03", "B", "R3"), // below 10k threshold
      tx(4, 77, "2026-03-04", "C", "R3"), // reused ref
      tx(5, 3_000, "2026-03-07", "D", "R5"), // round + Saturday
      tx(6, 10_000, "2026-03-04", "E", "R6"), // exactly at threshold: not "below", but round
    ];
    const r = scanTransactions(txs);
    const flagsFor = (row: number) => r.flagged.find((f) => f.tx.row === row)?.flags.map((f) => f.test) ?? [];
    expect(flagsFor(1)).toContain("duplicate");
    expect(flagsFor(2)).toContain("duplicate");
    expect(flagsFor(3)).toEqual(expect.arrayContaining(["threshold", "duplicateRef"]));
    expect(flagsFor(4)).toContain("duplicateRef");
    expect(flagsFor(5)).toEqual(expect.arrayContaining(["round", "weekend"]));
    expect(flagsFor(6)).not.toContain("threshold");
    expect(flagsFor(6)).toContain("round");
    expect(r.counts.duplicate).toBe(2);
  });

  it("does not treat same-amount rows as duplicates without date or vendor", () => {
    const r = scanTransactions([tx(1, 50, null), tx(2, 50, null)]);
    expect(r.counts.duplicate).toBe(0);
  });

  it("detects large outliers on a log scale", () => {
    const txs: Transaction[] = [];
    for (let i = 0; i < 100; i++) txs.push(tx(i + 1, 100 + (i % 50) * 10, null, `V${i}`));
    txs.push(tx(101, 5_000_000, null, "X"));
    const r = scanTransactions(txs);
    expect(r.flagged.find((f) => f.tx.row === 101)?.flags.some((f) => f.test === "outlier")).toBe(true);
    expect(r.counts.outlier).toBe(1);
  });

  it("returns a low, empty result for an empty ledger", () => {
    const r = scanTransactions([]);
    expect(r.total).toBe(0);
    expect(r.riskScore).toBe(0);
    expect(r.flagged).toEqual([]);
  });

  it("finds the anomalies planted in the sample ledger", () => {
    const parsed = Papa.parse<Record<string, string>>(generateSampleCsv(), { header: true, skipEmptyLines: true });
    expect(parsed.errors).toEqual([]);
    const map = guessMapping(parsed.meta.fields ?? []);
    expect(map).toEqual({ amount: "amount", date: "date", vendor: "vendor", ref: "invoice_id" });
    const built = buildTransactions(parsed.data, map);
    expect(built.skipped).toBe(0);
    expect(built.unparsedDates).toBe(0);
    expect(built.transactions.length).toBe(1400 + 28 + 6 + 4 + 12 + 2);

    const r = scanTransactions(built.transactions);
    expect(r.counts.threshold).toBeGreaterThanOrEqual(28);
    expect(r.counts.duplicate).toBeGreaterThanOrEqual(12);
    expect(r.counts.duplicateRef).toBeGreaterThanOrEqual(8);
    expect(r.counts.weekend).toBeGreaterThanOrEqual(4);
    const outlierAmounts = r.flagged.filter((f) => f.flags.some((x) => x.test === "outlier")).map((f) => f.tx.amount);
    expect(outlierAmounts).toEqual(expect.arrayContaining([1_850_000, 2_400_000]));
    expect(r.notes.some((n) => n.includes("just below"))).toBe(true);
    expect(r.riskLabel).not.toBe("Low");
    // the sample is deterministic
    expect(generateSampleCsv()).toBe(generateSampleCsv());
  });
});

describe("flaggedToCsv", () => {
  it("escapes quotes/commas and neutralizes spreadsheet formulas", () => {
    const t: Transaction = { row: 3, amount: -5, date: null, vendor: "", ref: "", raw: { name: '=HYPERLINK("x")', amount: "-5", memo: "a, b" } };
    const csv = flaggedToCsv([{ tx: t, flags: [{ test: "round", severity: "low", reason: "r" }], score: 1 }], ["name", "amount", "memo"]);
    const [, line] = csv.split("\n");
    expect(line).toContain(`"'=HYPERLINK(""x"")"`);
    expect(line).toContain(",-5,");
    expect(line).toContain('"a, b"');
  });
});
