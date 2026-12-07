/**
 * The SME (UMKM) check from the group's proposal: four indicators, three zones, one status, then
 * three decisions (accounting, legal, management). The rules mirror the formulas of the Uji_W sheet in
 * data/Fivisor Dataset.xlsx exactly, including rounding to 6 decimals before comparing, so every
 * boundary value falls in the healthier zone.
 */
import { LEGAL_CASES, RED_FLAGS } from "../data/dataset";

/** Thresholds as fractions (sheet Aturan). */
export const RULES = {
  marginSehatMin: 0.03,
  marginSehatMax: 0.1,
  marginWaspadaMax: 0.15,
  piutangSehatMax: 0.05,
  piutangWaspadaMax: 0.15,
  kasSehatMin: 0.9,
  kasWaspadaMin: 0.3,
  utangSehatMax: 0.3,
  utangWaspadaMax: 0.6,
} as const;

export type Zone = "sehat" | "waspada" | "berisiko" | "na";
export type UmkmStatus = Exclude<Zone, "na">;
export type IndicatorKey = "margin" | "piutang" | "kas" | "utang";
export const INDICATORS: readonly IndicatorKey[] = ["margin", "piutang", "kas", "utang"];

export const AUTO_FLAGS = ["RF01", "RF02", "RF03", "RF04", "RF05", "RF06", "RF07"] as const;
/** Red flags the numbers cannot show: the owner answers a yes/no question for each. */
export const MANUAL_FLAGS = ["RF08", "RF09", "RF10", "RF11", "RF12"] as const;
export type FlagCode = (typeof AUTO_FLAGS)[number] | (typeof MANUAL_FLAGS)[number];
export type ManualFlag = (typeof MANUAL_FLAGS)[number];

/** All amounts in the same unit (the dataset uses Rp million). Profit is revenue minus costs. */
export interface UmkmInput {
  pendapatan: number;
  biaya: number;
  kas: number;
  piutang: number;
  utang: number;
}

export interface Indicator {
  key: IndicatorKey;
  /** The ratio as a fraction, or null when it cannot be computed (cash/profit with profit ≤ 0). */
  value: number | null;
  zone: Zone;
}

export interface UmkmResult {
  laba: number;
  indicators: Indicator[];
  status: UmkmStatus;
  berisiko: number;
  waspada: number;
  flags: FlagCode[];
  decisions: Decisions;
}

export interface Decisions {
  /** Accounting cases (K) whose journals explain what to check. */
  accounting: string[];
  /** Legal cases (H) to review, in code order. */
  legal: string[];
  /** Management cases (M) that become the action plan, most urgent first. */
  management: string[];
}

/** Excel ROUND(x, 6): half away from zero. */
function round6(x: number): number {
  return (Math.sign(x) * Math.round(Math.abs(x) * 1e6)) / 1e6;
}

export function marginZone(m: number): Zone {
  const r = round6(m);
  if (r < 0 || r > RULES.marginWaspadaMax) return "berisiko";
  if (r >= RULES.marginSehatMin && r <= RULES.marginSehatMax) return "sehat";
  return "waspada";
}

export function piutangZone(p: number): Zone {
  const r = round6(p);
  return r <= RULES.piutangSehatMax ? "sehat" : r <= RULES.piutangWaspadaMax ? "waspada" : "berisiko";
}

export function kasZone(k: number | null): Zone {
  if (k === null) return "na";
  const r = round6(k);
  return r >= RULES.kasSehatMin ? "sehat" : r >= RULES.kasWaspadaMin ? "waspada" : "berisiko";
}

export function utangZone(u: number): Zone {
  const r = round6(u);
  return r <= RULES.utangSehatMax ? "sehat" : r <= RULES.utangWaspadaMax ? "waspada" : "berisiko";
}

/** Berisiko with two or more Berisiko indicators; Waspada with any Waspada or exactly one Berisiko; else Sehat. */
export function overallStatus(zones: Zone[]): UmkmStatus {
  const b = zones.filter((z) => z === "berisiko").length;
  const w = zones.filter((z) => z === "waspada").length;
  if (b >= 2) return "berisiko";
  if (b === 1 || w >= 1) return "waspada";
  return "sehat";
}

export function analyzeUmkm(input: UmkmInput, manual: readonly ManualFlag[] = []): UmkmResult {
  const { pendapatan, biaya, kas, piutang, utang } = input;
  const laba = pendapatan - biaya;
  const ratio = (x: number) => (pendapatan === 0 ? 0 : x / pendapatan);
  const margin = ratio(laba);
  const kasLaba = laba <= 0 ? null : kas / laba;

  const indicators: Indicator[] = [
    { key: "margin", value: margin, zone: marginZone(margin) },
    { key: "piutang", value: ratio(piutang), zone: piutangZone(ratio(piutang)) },
    { key: "kas", value: kasLaba, zone: kasZone(kasLaba) },
    { key: "utang", value: ratio(utang), zone: utangZone(ratio(utang)) },
  ];
  const zone = (k: IndicatorKey) => indicators.find((i) => i.key === k)!.zone;
  const zones = indicators.map((i) => i.zone);
  const status = overallStatus(zones);

  // Red flags from the numbers (sheet RedFlag, column Pemicu)
  const m = round6(margin);
  const flags: FlagCode[] = [];
  if (zone("kas") === "berisiko" || zone("kas") === "waspada") flags.push("RF01");
  if (zone("piutang") === "berisiko") flags.push("RF02");
  if (m > RULES.marginWaspadaMax) flags.push("RF03");
  if (zone("utang") === "berisiko") flags.push("RF04");
  if (m < 0) flags.push("RF05");
  // The sheet's trigger is "Kas/Laba Berisiko with cash < 0"; negative cash is flagged on a loss too.
  if (kas < 0) flags.push("RF06");
  if (m >= 0 && m < RULES.marginSehatMin) flags.push("RF07");
  for (const f of MANUAL_FLAGS) if (manual.includes(f)) flags.push(f);

  return {
    laba,
    indicators,
    status,
    berisiko: zones.filter((z) => z === "berisiko").length,
    waspada: zones.filter((z) => z === "waspada").length,
    flags,
    decisions: decide(indicators, status, flags),
  };
}

/**
 * Management cases per red flag. The RedFlag sheet links M4 to RF07 and M10, M20 to RF10;
 * the rest is Fivisor's reading of which draft case (M1–M20) answers each finding.
 */
const MANAGEMENT_BY_FLAG: Record<FlagCode, string[]> = {
  RF01: ["M7", "M18", "M20"],
  RF02: ["M19", "M18"],
  RF03: ["M13", "M20"],
  RF04: ["M11", "M7"],
  RF05: ["M3", "M4", "M2"],
  RF06: ["M20", "M7"],
  RF07: ["M4", "M2", "M8"],
  RF08: ["M15", "M20"],
  RF09: ["M7", "M15"],
  RF10: ["M10", "M20"],
  RF11: ["M15"],
  RF12: ["M15"],
};

/** Indicators outside the Sehat zone that raise no red flag still get a case to work from. */
const BY_ZONE: Record<IndicatorKey, { accounting: string[]; management: string[] }> = {
  margin: { accounting: [], management: ["M4", "M13"] },
  piutang: { accounting: ["K32"], management: ["M19"] },
  kas: { accounting: ["K10"], management: ["M7"] },
  utang: { accounting: ["K35"], management: ["M11"] },
};

const num = (code: string) => Number(code.replace(/\D/g, ""));
const uniq = (xs: string[]) => [...new Set(xs)];

function decide(indicators: Indicator[], status: UmkmStatus, flags: FlagCode[]): Decisions {
  const related = (prefix: string) => flags.flatMap((f) => RED_FLAGS.find((r) => r.code === f)?.related.filter((c) => c.startsWith(prefix)) ?? []);
  const offZone = indicators.filter((i) => i.zone === "waspada" || i.zone === "berisiko").map((i) => i.key);

  const accounting = uniq([...related("K"), ...offZone.flatMap((k) => BY_ZONE[k].accounting)]);

  const legal = uniq([...related("H"), ...LEGAL_CASES.filter((h) => h.flags.some((f) => flags.includes(f as FlagCode))).map((h) => h.code)]).sort(
    (a, b) => num(a) - num(b),
  );

  const management = uniq([
    ...flags.flatMap((f) => MANAGEMENT_BY_FLAG[f]),
    ...offZone.flatMap((k) => BY_ZONE[k].management),
    ...(status === "sehat" && flags.length === 0 ? ["M1", "M14"] : []),
  ]);

  return { accounting, legal, management };
}

export function validateUmkm(input: UmkmInput, labels: Record<keyof UmkmInput, string>, msg: { number: (f: string) => string; positive: (f: string) => string; nonNegative: (f: string) => string }): string[] {
  const errors: string[] = [];
  for (const k of Object.keys(labels) as (keyof UmkmInput)[]) {
    if (!Number.isFinite(input[k])) errors.push(msg.number(labels[k]));
  }
  if (errors.length) return errors;
  if (input.pendapatan <= 0) errors.push(msg.positive(labels.pendapatan));
  for (const k of ["biaya", "piutang", "utang"] as const) if (input[k] < 0) errors.push(msg.nonNegative(labels[k]));
  return errors;
}
