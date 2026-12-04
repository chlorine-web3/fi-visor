import { describe, expect, it } from "vitest";
import { pickLocale, switchLocalePath } from "../config";
import { getDict } from "../dictionaries";
import { analyzeStartup, SAMPLE_STARTUP, validateStartupInputs } from "../../lib/startup";
import { beneish, SAMPLE_CUR, SAMPLE_PREV, statementRedFlags, validateYear } from "../../lib/statements";
import { buildTransactions, generateSampleCsv, guessMapping, scanTransactions } from "../../lib/fraud";
import Papa from "papaparse";

describe("pickLocale", () => {
  it.each([
    [null, undefined, "en"],
    ["id-ID,id;q=0.9,en-US;q=0.8", undefined, "id"],
    ["en-US,en;q=0.9,id;q=0.8", undefined, "en"],
    ["fr-FR,fr;q=0.9,id;q=0.8,en;q=0.5", undefined, "id"],
    ["en;q=0.2,id;q=0.7", undefined, "id"],
    ["in", undefined, "id"],
    ["fr, de", undefined, "en"],
    ["id;q=0", undefined, "en"],
    ["en-US", "id", "id"],
    ["id-ID", "en", "en"],
    ["id-ID", "xx", "id"],
  ] as const)("%j + cookie %j → %s", (header, cookie, expected) => {
    expect(pickLocale(header, cookie)).toBe(expected);
  });
});

describe("switchLocalePath", () => {
  it.each([
    ["/en", "id", "/id"],
    ["/en/fraud", "id", "/id/fraud"],
    ["/id/statements", "en", "/en/statements"],
    ["/", "id", "/id"],
    ["/fraud", "id", "/id/fraud"],
  ] as const)("%s → %s = %s", (path, to, expected) => {
    expect(switchLocalePath(path, to)).toBe(expected);
  });
});

describe("dictionaries", () => {
  it("Indonesian has every English key with the same shape", () => {
    const shape = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v;
    expect(shape(getDict("id"))).toEqual(shape(getDict("en")));
  });
});

describe("language never changes the numbers", () => {
  it("startup: same score, statuses and insight count; wording differs", () => {
    const en = analyzeStartup(SAMPLE_STARTUP, "en");
    const id = analyzeStartup(SAMPLE_STARTUP, "id");
    expect(id.score).toBe(en.score);
    expect(id.metrics.map((m) => [m.key, m.value, m.status])).toEqual(en.metrics.map((m) => [m.key, m.value, m.status]));
    expect(id.insights.map((i) => i.status)).toEqual(en.insights.map((i) => i.status));
    expect(id.insights[0].text).not.toBe(en.insights[0].text);
    expect(validateStartupInputs({ ...SAMPLE_STARTUP, cash: -1 }, "id")).toEqual(["Kas yang dimiliki tidak boleh negatif."]);
  });

  it("statements: same M-score and flag severities", () => {
    const en = beneish(SAMPLE_CUR, SAMPLE_PREV, "en");
    const id = beneish(SAMPLE_CUR, SAMPLE_PREV, "id");
    expect(id.mScore).toBe(en.mScore);
    expect(id.indices.map((i) => i.flagged)).toEqual(en.indices.map((i) => i.flagged));
    expect(statementRedFlags(SAMPLE_CUR, SAMPLE_PREV, "id").map((f) => f.severity)).toEqual(
      statementRedFlags(SAMPLE_CUR, SAMPLE_PREV, "en").map((f) => f.severity),
    );
    expect(validateYear({ ...SAMPLE_CUR, revenue: 0 }, "Tahun berjalan", "id")).toContain("Tahun berjalan: pendapatan harus lebih besar dari nol.");
  });

  it("fraud: same risk score and flags for the sample ledger", () => {
    const parsed = Papa.parse<Record<string, string>>(generateSampleCsv(), { header: true, skipEmptyLines: "greedy" });
    const { transactions } = buildTransactions(parsed.data, guessMapping(parsed.meta.fields ?? []));
    const en = scanTransactions(transactions, undefined, "en");
    const id = scanTransactions(transactions, undefined, "id");
    expect(id.riskScore).toBe(en.riskScore);
    expect(id.riskLabel).toBe(en.riskLabel);
    expect(id.counts).toEqual(en.counts);
    expect(id.notes.length).toBe(en.notes.length);
    expect(id.flagged.map((f) => f.score)).toEqual(en.flagged.map((f) => f.score));
  });
});
