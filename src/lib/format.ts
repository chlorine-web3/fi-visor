/** Shared number formatting helpers. All functions are safe for NaN / Infinity / null. */

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

export function fmtMoney(v: number | null | undefined, opts: { compact?: boolean } = {}): string {
  if (!isFiniteNumber(v)) return "—";
  const abs = Math.abs(v);
  if (opts.compact && abs >= 1000) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(v);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: abs >= 100 || v === 0 ? 0 : 2,
  }).format(v);
}

export function fmtNumber(v: number | null | undefined, digits = 1): string {
  if (!isFiniteNumber(v)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(v);
}

export function fmtPct(v: number | null | undefined, digits = 1): string {
  if (!isFiniteNumber(v)) return "—";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(v)}%`;
}

export function fmtMonths(v: number | null | undefined, words: { unit: string; unlimited: string } = { unit: "mo", unlimited: "Unlimited" }): string {
  if (v === Infinity) return words.unlimited;
  if (!isFiniteNumber(v)) return "—";
  return `${fmtNumber(v, 1)} ${words.unit}`;
}

export function fmtRatio(v: number | null | undefined, digits = 2): string {
  if (!isFiniteNumber(v)) return "—";
  return `${fmtNumber(v, digits)}×`;
}
