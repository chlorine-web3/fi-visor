import type { Lang } from "./lang";

/**
 * Transaction-level fraud screening.
 * These are statistical red flags used in forensic accounting to prioritize review —
 * they are indicators, never proof of fraud.
 */

export type Severity = "high" | "medium" | "low";

export interface Transaction {
  row: number; // 1-based data row number in the source file (excluding header)
  amount: number;
  date: Date | null;
  vendor: string;
  ref: string;
  raw: Record<string, string>;
}

export interface Flag {
  test: TestKey;
  severity: Severity;
  reason: string;
}

export type TestKey = "duplicate" | "duplicateRef" | "threshold" | "outlier" | "round" | "weekend";

export const TEST_LABELS: Record<TestKey, string> = {
  duplicate: "Exact duplicate",
  duplicateRef: "Duplicate reference",
  threshold: "Just below threshold",
  outlier: "Statistical outlier",
  round: "Round amount",
  weekend: "Weekend posting",
};

const TEST_LABELS_ID: Record<TestKey, string> = {
  duplicate: "Duplikat persis",
  duplicateRef: "Referensi ganda",
  threshold: "Tepat di bawah batas",
  outlier: "Pencilan statistik",
  round: "Angka bulat",
  weekend: "Dicatat akhir pekan",
};

export function testLabels(lang: Lang = "en"): Record<TestKey, string> {
  return lang === "id" ? TEST_LABELS_ID : TEST_LABELS;
}

export const SEVERITY_POINTS: Record<Severity, number> = { high: 10, medium: 4, low: 1 };

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

/**
 * Parse a currency-formatted amount. Handles "$1,234.56", "(1,234.56)", "-1234", "1234-",
 * European "1.234,56" and "1234,56" (comma followed by exactly two digits = decimal comma).
 */
export function parseAmount(input: string | number | null | undefined): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (input == null) return null;
  let s = String(input).trim();
  if (s === "") return null;
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  if (s.endsWith("-")) {
    negative = true;
    s = s.slice(0, -1).trim();
  }
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1).trim();
  } else if (s.startsWith("+")) {
    s = s.slice(1).trim();
  }
  // Strip currency symbols / codes and spaces
  s = s.replace(/[A-Za-z$€£¥₹\s ]/g, "");
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1);
  }
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1 && lastComma > lastDot) {
    // European style: 1.234,56
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d+,\d{2}$/.test(s)) {
    s = s.replace(",", ".");
  } else {
    s = s.replace(/,/g, "");
  }
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

export type DateOrder = "MDY" | "DMY";

function validYMD(y: number, m: number, d: number): Date | null {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1000 || y > 9999) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

/** Decide whether ambiguous a/b/yyyy dates in a column are month-first or day-first. */
export function detectDateOrder(values: string[]): DateOrder {
  let dayFirstEvidence = 0;
  let monthFirstEvidence = 0;
  for (const v of values) {
    const m = /^\s*(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/.exec(v ?? "");
    if (!m) continue;
    const a = Number(m[1]);
    const b = Number(m[2]);
    if (a > 12 && b <= 12) dayFirstEvidence++;
    if (b > 12 && a <= 12) monthFirstEvidence++;
  }
  return dayFirstEvidence > monthFirstEvidence ? "DMY" : "MDY";
}

/** Parse a date string into a UTC date (time of day ignored). Returns null if unrecognized. */
export function parseDate(input: string | null | undefined, order: DateOrder = "MDY"): Date | null {
  if (input == null) return null;
  const s = String(input).trim();
  if (!s) return null;
  // ISO / year-first: 2024-03-15, 2024/03/15, 2024-03-15T10:00:00Z
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T\s])/.exec(s);
  if (m) return validYMD(Number(m[1]), Number(m[2]), Number(m[3]));
  // a/b/yyyy or a-b-yy
  m = /^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2}|\d{4})(?:$|[T\s,])/.exec(s);
  if (m) {
    let y = Number(m[3]);
    if (m[3].length === 2) y += y >= 70 ? 1900 : 2000;
    const a = Number(m[1]);
    const b = Number(m[2]);
    return order === "DMY" ? validYMD(y, b, a) : validYMD(y, a, b);
  }
  // Textual month formats: "15 Mar 2024", "Mar 15, 2024"
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  m = /^(\d{1,2})[\s\-]([A-Za-z]{3,9})[\s\-,]+(\d{4})/.exec(s);
  if (m) {
    const mi = months.indexOf(m[2].slice(0, 3).toLowerCase());
    if (mi >= 0) return validYMD(Number(m[3]), mi + 1, Number(m[1]));
  }
  m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/.exec(s);
  if (m) {
    const mi = months.indexOf(m[1].slice(0, 3).toLowerCase());
    if (mi >= 0) return validYMD(Number(m[3]), mi + 1, Number(m[2]));
  }
  return null;
}

export interface ColumnMapping {
  amount: string;
  date: string; // "" = not mapped
  vendor: string;
  ref: string;
}

const CANDIDATES: Record<keyof ColumnMapping, RegExp[]> = {
  amount: [/^amount$/i, /amount/i, /^(value|total|sum|debit|payment)$/i, /(value|total|price|debit)/i],
  date: [/^date$/i, /date/i, /(time|posted|day)/i],
  vendor: [/^(vendor|payee|merchant|supplier|counterparty)$/i, /(vendor|payee|merchant|supplier|counterparty|beneficiary)/i, /^(name|description|memo)$/i],
  ref: [/^(id|ref|reference|invoice|invoice ?(no|number|#)|transaction ?id|txn ?id|check ?(no|number))$/i, /(invoice|reference|txn|transaction ?id|check)/i],
};

export function guessMapping(headers: string[]): ColumnMapping {
  const used = new Set<string>();
  const pick = (key: keyof ColumnMapping): string => {
    for (const re of CANDIDATES[key]) {
      const h = headers.find((x) => !used.has(x) && re.test(x.trim()));
      if (h) {
        used.add(h);
        return h;
      }
    }
    return "";
  };
  // amount first so "Amount" never gets claimed by another field
  const amount = pick("amount");
  const date = pick("date");
  const ref = pick("ref");
  const vendor = pick("vendor");
  return { amount, date, vendor, ref };
}

export interface BuildResult {
  transactions: Transaction[];
  skipped: number; // rows without a parsable amount
  dateOrder: DateOrder;
  unparsedDates: number;
}

export function buildTransactions(rows: Record<string, string>[], map: ColumnMapping): BuildResult {
  const dateOrder = map.date ? detectDateOrder(rows.map((r) => r[map.date] ?? "")) : "MDY";
  const transactions: Transaction[] = [];
  let skipped = 0;
  let unparsedDates = 0;
  rows.forEach((r, idx) => {
    const amount = parseAmount(r[map.amount]);
    if (amount === null) {
      skipped++;
      return;
    }
    let date: Date | null = null;
    if (map.date) {
      date = parseDate(r[map.date], dateOrder);
      if (!date && (r[map.date] ?? "").trim() !== "") unparsedDates++;
    }
    transactions.push({
      row: idx + 1,
      amount,
      date,
      vendor: map.vendor ? (r[map.vendor] ?? "").trim() : "",
      ref: map.ref ? (r[map.ref] ?? "").trim() : "",
      raw: r,
    });
  });
  return { transactions, skipped, dateOrder, unparsedDates };
}

// ---------------------------------------------------------------------------
// Benford's Law (first digit)
// ---------------------------------------------------------------------------

export const BENFORD_EXPECTED: number[] = Array.from({ length: 9 }, (_, i) => Math.log10(1 + 1 / (i + 1)));

/** Chi-square critical value, 8 degrees of freedom, alpha = 0.05 */
export const CHI2_CRITICAL_8DF_05 = 15.507;
/** Minimum sample for a meaningful first-digit test. */
export const BENFORD_MIN_N = 100;

export function firstDigit(x: number): number | null {
  const a = Math.abs(x);
  if (!Number.isFinite(a) || a === 0) return null;
  const d = Number(a.toExponential().charAt(0));
  return d >= 1 && d <= 9 ? d : null;
}

export type BenfordConformity = "close" | "acceptable" | "marginal" | "nonconformity" | "insufficient";

export interface BenfordDigit {
  digit: number;
  count: number;
  observed: number; // proportion
  expected: number; // proportion
  z: number;
  significant: boolean; // z > 1.96
}

export interface BenfordResult {
  n: number;
  digits: BenfordDigit[];
  chiSquare: number;
  mad: number;
  conformity: BenfordConformity;
  chiSquareSignificant: boolean;
}

/**
 * First-digit Benford test following Nigrini: amounts below 10 are excluded.
 * MAD thresholds (first digit): ≤0.006 close, ≤0.012 acceptable, ≤0.015 marginal, else nonconformity.
 */
export function benfordFirstDigit(amounts: number[]): BenfordResult {
  const counts = new Array(9).fill(0) as number[];
  let n = 0;
  for (const amt of amounts) {
    if (!Number.isFinite(amt) || Math.abs(amt) < 10) continue;
    const d = firstDigit(amt);
    if (d === null) continue;
    counts[d - 1]++;
    n++;
  }
  let chiSquare = 0;
  let madSum = 0;
  const digits: BenfordDigit[] = counts.map((count, i) => {
    const expected = BENFORD_EXPECTED[i];
    const observed = n > 0 ? count / n : 0;
    if (n > 0) {
      const expCount = expected * n;
      chiSquare += (count - expCount) ** 2 / expCount;
      madSum += Math.abs(observed - expected);
    }
    let z = 0;
    if (n > 0) {
      const se = Math.sqrt((expected * (1 - expected)) / n);
      const num = Math.abs(observed - expected) - 1 / (2 * n);
      z = num > 0 ? num / se : 0;
    }
    return { digit: i + 1, count, observed, expected, z, significant: z > 1.96 };
  });
  const mad = n > 0 ? madSum / 9 : 0;
  let conformity: BenfordConformity;
  if (n < BENFORD_MIN_N) conformity = "insufficient";
  else if (mad <= 0.006) conformity = "close";
  else if (mad <= 0.012) conformity = "acceptable";
  else if (mad <= 0.015) conformity = "marginal";
  else conformity = "nonconformity";
  return { n, digits, chiSquare, mad, conformity, chiSquareSignificant: n >= BENFORD_MIN_N && chiSquare > CHI2_CRITICAL_8DF_05 };
}

// ---------------------------------------------------------------------------
// Full scan
// ---------------------------------------------------------------------------

export interface ScanOptions {
  thresholds: number[]; // approval / reporting limits, e.g. [10000, 5000]
  thresholdBandPct: number; // flag amounts within this % below a threshold
}

export const DEFAULT_SCAN_OPTIONS: ScanOptions = { thresholds: [10000, 5000], thresholdBandPct: 5 };

export interface FlaggedTransaction {
  tx: Transaction;
  flags: Flag[];
  score: number;
}

export interface ScanResult {
  total: number;
  totalAmount: number;
  flagged: FlaggedTransaction[]; // sorted by score desc, then row asc
  counts: Record<TestKey, number>;
  benford: BenfordResult;
  roundShare: number | null; // share of |amount| >= 100 that are multiples of 100
  weekendShare: number | null;
  datedCount: number;
  riskScore: number; // 0-100
  riskLabel: "Low" | "Moderate" | "Elevated" | "High";
  notes: string[];
}

function median(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  const mid = Math.floor(n / 2);
  return n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function fmtAmt(n: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
}

function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Round amounts to cents to avoid floating-point noise in equality / modulus checks. */
function cents(n: number): number {
  return Math.round(n * 100);
}

const rows = (g: Transaction[], tx: Transaction) =>
  g
    .filter((o) => o !== tx)
    .slice(0, 5)
    .map((o) => o.row)
    .join(", ");

const SCAN_TEXT = {
  en: {
    duplicate: (date: boolean, vendor: boolean, others: number, list: string, more: boolean) =>
      `Same amount${date ? ", date" : ""}${vendor ? " and vendor" : ""} as ${others} other row(s): ${list}${more ? "…" : ""}`,
    duplicateRef: (ref: string, list: string) => `Reference "${ref}" also used on row(s) ${list}`,
    threshold: (a: string, pct: string, t: string) => `${a} is ${pct}% below the ${t} limit`,
    splitting: (below: number, t: string, above: number) =>
      `${below} transactions fall just below the ${t} limit vs ${above} just above it — a classic sign of splitting payments to avoid approval.`,
    outlier: (a: string, typical: string, z: string) => `Unusually large: ${a} vs typical ${typical} (robust z = ${z})`,
    extreme: (a: string, x: string, p99: string) => `Extreme amount: ${a} is ${x}× the 99th-percentile payment (${p99})`,
    outlierSkipped: "Outlier test skipped: needs at least 20 non-zero transactions.",
    round: (a: string) => `Round amount ${a}`,
    roundShare: (pct: string) =>
      `${pct}% of amounts ≥ 100 are exact multiples of 100. Genuine invoices rarely are; estimates and fabricated entries often are.`,
    weekend: (sunday: boolean, day: string) => `Posted on a ${sunday ? "Sunday" : "Saturday"} (${day})`,
    benfordFew: (min: number, n: number) => `Benford test needs at least ${min} amounts ≥ 10 (found ${n}); its result is not reliable.`,
  },
  id: {
    duplicate: (date: boolean, vendor: boolean, others: number, list: string, more: boolean) =>
      `Jumlah${date ? ", tanggal" : ""}${vendor ? " dan vendor" : ""} sama dengan ${others} baris lain: ${list}${more ? "…" : ""}`,
    duplicateRef: (ref: string, list: string) => `Referensi "${ref}" juga dipakai di baris ${list}`,
    threshold: (a: string, pct: string, t: string) => `${a} berada ${pct}% di bawah batas ${t}`,
    splitting: (below: number, t: string, above: number) =>
      `${below} transaksi berada tepat di bawah batas ${t}, sementara hanya ${above} tepat di atasnya — tanda klasik pemecahan pembayaran untuk menghindari persetujuan.`,
    outlier: (a: string, typical: string, z: string) => `Sangat besar: ${a} dibanding tipikal ${typical} (z robust = ${z})`,
    extreme: (a: string, x: string, p99: string) => `Jumlah ekstrem: ${a} adalah ${x}× pembayaran persentil ke-99 (${p99})`,
    outlierSkipped: "Uji pencilan dilewati: butuh minimal 20 transaksi bukan nol.",
    round: (a: string) => `Angka bulat ${a}`,
    roundShare: (pct: string) =>
      `${pct}% jumlah ≥ 100 merupakan kelipatan persis 100. Faktur asli jarang begitu; estimasi dan entri rekaan sering begitu.`,
    weekend: (sunday: boolean, day: string) => `Dicatat pada hari ${sunday ? "Minggu" : "Sabtu"} (${day})`,
    benfordFew: (min: number, n: number) => `Uji Benford butuh minimal ${min} jumlah ≥ 10 (ditemukan ${n}); hasilnya tidak andal.`,
  },
} satisfies Record<Lang, unknown>;

export function scanTransactions(txs: Transaction[], options: ScanOptions = DEFAULT_SCAN_OPTIONS, lang: Lang = "en"): ScanResult {
  const t = SCAN_TEXT[lang];
  const flagsByRow = new Map<number, Flag[]>();
  const add = (tx: Transaction, flag: Flag) => {
    const list = flagsByRow.get(tx.row);
    if (list) {
      if (!list.some((f) => f.test === flag.test)) list.push(flag);
    } else flagsByRow.set(tx.row, [flag]);
  };
  const counts: Record<TestKey, number> = { duplicate: 0, duplicateRef: 0, threshold: 0, outlier: 0, round: 0, weekend: 0 };
  const notes: string[] = [];
  let riskNotes = 0; // notes that describe a ledger-wide red flag (not data-quality caveats)

  // 1. Exact duplicates: same amount + same date + same vendor
  const dupGroups = new Map<string, Transaction[]>();
  for (const tx of txs) {
    const key = `${cents(tx.amount)}|${tx.date ? isoDay(tx.date) : ""}|${tx.vendor.toLowerCase()}`;
    const g = dupGroups.get(key);
    if (g) g.push(tx);
    else dupGroups.set(key, [tx]);
  }
  for (const g of dupGroups.values()) {
    if (g.length < 2) continue;
    // Without a date or vendor column, same-amount matches are too common to be meaningful.
    if (!g[0].date && !g[0].vendor) continue;
    for (const tx of g) {
      add(tx, {
        test: "duplicate",
        severity: "high",
        reason: t.duplicate(!!g[0].date, !!g[0].vendor, g.length - 1, rows(g, tx), g.length > 6),
      });
      counts.duplicate++;
    }
  }

  // 2. Duplicate reference / invoice numbers
  const refGroups = new Map<string, Transaction[]>();
  for (const tx of txs) {
    if (!tx.ref) continue;
    const key = tx.ref.toLowerCase();
    const g = refGroups.get(key);
    if (g) g.push(tx);
    else refGroups.set(key, [tx]);
  }
  for (const g of refGroups.values()) {
    if (g.length < 2) continue;
    for (const tx of g) {
      add(tx, {
        test: "duplicateRef",
        severity: "high",
        reason: t.duplicateRef(tx.ref, rows(g, tx)),
      });
      counts.duplicateRef++;
    }
  }

  // 3. Just below approval / reporting thresholds
  const thresholds = options.thresholds.filter((t) => Number.isFinite(t) && t > 0);
  const band = Math.min(Math.max(options.thresholdBandPct, 0), 50) / 100;
  for (const tx of txs) {
    const a = Math.abs(tx.amount);
    for (const lim of thresholds) {
      if (a < lim && a >= lim * (1 - band)) {
        add(tx, {
          test: "threshold",
          severity: "medium",
          reason: t.threshold(fmtAmt(a), (((lim - a) / lim) * 100).toFixed(1), fmtAmt(lim)),
        });
        counts.threshold++;
        break;
      }
    }
  }
  for (const lim of thresholds) {
    const below = txs.filter((tx) => Math.abs(tx.amount) < lim && Math.abs(tx.amount) >= lim * (1 - band)).length;
    const above = txs.filter((tx) => Math.abs(tx.amount) >= lim && Math.abs(tx.amount) < lim * (1 + band)).length;
    if (below >= 5 && below >= 3 * Math.max(above, 1)) {
      notes.push(t.splitting(below, fmtAmt(lim), above));
      riskNotes++;
    }
  }

  // 4. Outliers:
  //    a) robust (median/MAD) z-score on log10(|amount|) — catches values far from the typical size
  //    b) more than 10× the 99th percentile — catches extreme values in ledgers whose amounts
  //       legitimately span several orders of magnitude (where (a) is too lax)
  const positives = txs.filter((tx) => Math.abs(tx.amount) > 0);
  if (positives.length >= 20) {
    const logs = positives.map((tx) => Math.log10(Math.abs(tx.amount))).sort((a, b) => a - b);
    const med = median(logs);
    const mad = median(logs.map((v) => Math.abs(v - med)).sort((a, b) => a - b));
    const sortedAbs = positives.map((tx) => Math.abs(tx.amount)).sort((a, b) => a - b);
    const p99 = positives.length >= 50 ? sortedAbs[Math.floor(0.99 * (sortedAbs.length - 1))] : null;
    for (const tx of positives) {
      const a = Math.abs(tx.amount);
      const mz = mad > 0 ? (0.6745 * (Math.log10(a) - med)) / mad : 0;
      if (mz > 3.5) {
        add(tx, {
          test: "outlier",
          severity: mz > 5 ? "high" : "medium",
          reason: t.outlier(fmtAmt(a), fmtAmt(Math.pow(10, med)), mz.toFixed(1)),
        });
        counts.outlier++;
      } else if (p99 !== null && a > 10 * p99) {
        add(tx, {
          test: "outlier",
          severity: "high",
          reason: t.extreme(fmtAmt(a), (a / p99).toFixed(0), fmtAmt(p99)),
        });
        counts.outlier++;
      }
    }
  } else if (txs.length > 0) {
    notes.push(t.outlierSkipped);
  }

  // 5. Round amounts (multiples of 1,000 at or above 1,000)
  let roundEligible = 0;
  let roundHundreds = 0;
  for (const tx of txs) {
    const c = Math.abs(cents(tx.amount));
    if (c >= 10000) {
      roundEligible++;
      if (c % 10000 === 0) roundHundreds++;
    }
    if (c >= 100000 && c % 100000 === 0) {
      add(tx, { test: "round", severity: "low", reason: t.round(fmtAmt(Math.abs(tx.amount))) });
      counts.round++;
    }
  }
  const roundShare = roundEligible > 0 ? roundHundreds / roundEligible : null;
  if (roundShare !== null && roundEligible >= 30 && roundShare > 0.15) {
    notes.push(t.roundShare((roundShare * 100).toFixed(0)));
    riskNotes++;
  }

  // 6. Weekend postings
  const dated = txs.filter((tx) => tx.date);
  let weekend = 0;
  for (const tx of dated) {
    const day = tx.date!.getUTCDay();
    if (day === 0 || day === 6) {
      weekend++;
      add(tx, { test: "weekend", severity: "low", reason: t.weekend(day === 0, isoDay(tx.date!)) });
      counts.weekend++;
    }
  }
  const weekendShare = dated.length > 0 ? weekend / dated.length : null;

  // Benford
  const benford = benfordFirstDigit(txs.map((t) => t.amount));
  if (benford.conformity === "insufficient") {
    notes.push(t.benfordFew(BENFORD_MIN_N, benford.n));
  }

  const flagged: FlaggedTransaction[] = [];
  const byRow = new Map(txs.map((t) => [t.row, t]));
  for (const [row, flags] of flagsByRow) {
    const tx = byRow.get(row)!;
    const sev: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
    flags.sort((a, b) => sev[a.severity] - sev[b.severity]);
    flagged.push({ tx, flags, score: flags.reduce((s, f) => s + SEVERITY_POINTS[f.severity], 0) });
  }
  flagged.sort((a, b) => b.score - a.score || a.tx.row - b.tx.row);

  // Overall risk score (0-100): share of serious flags + Benford deviation.
  const total = txs.length;
  let riskScore = 0;
  if (total > 0) {
    const highRows = flagged.filter((f) => f.flags.some((x) => x.severity === "high")).length;
    const medRows = flagged.filter((f) => !f.flags.some((x) => x.severity === "high") && f.flags.some((x) => x.severity === "medium")).length;
    const highPart = Math.min(45, (highRows / total) * 100 * 9); // 5% high-severity rows → 45
    const medPart = Math.min(25, (medRows / total) * 100 * 5); // 5% medium rows → 25
    const benfordPart =
      benford.conformity === "nonconformity" ? 20 : benford.conformity === "marginal" ? 12 : benford.conformity === "acceptable" ? 4 : 0;
    const notePart = Math.min(20, riskNotes * 10);
    riskScore = Math.round(Math.min(100, highPart + medPart + benfordPart + notePart));
  }
  const riskLabel = riskScore >= 60 ? "High" : riskScore >= 35 ? "Elevated" : riskScore >= 15 ? "Moderate" : "Low";

  return {
    total,
    totalAmount: txs.reduce((s, t) => s + t.amount, 0),
    flagged,
    counts,
    benford,
    roundShare,
    weekendShare,
    datedCount: dated.length,
    riskScore,
    riskLabel,
    notes,
  };
}

// ---------------------------------------------------------------------------
// Sample data (synthetic, deterministic)
// ---------------------------------------------------------------------------

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SAMPLE_VENDORS = [
  "Blue Harbor Logistics",
  "Cedar Office Supply",
  "Granite Cloud Hosting",
  "Lumen Marketing Co",
  "Northfield Legal LLP",
  "Pinecrest Facilities",
  "Quartz Data Services",
  "Riverbend Catering",
  "Summit Travel Agency",
  "Willow Consulting Group",
];

/** Generates a synthetic ledger with planted anomalies, as CSV text. */
export function generateSampleCsv(): string {
  const rand = mulberry32(20261203);
  const rows: string[][] = [];
  const start = Date.UTC(2026, 0, 1);
  const pickWeekday = () => {
    for (;;) {
      const d = new Date(start + Math.floor(rand() * 330) * 86400000);
      const wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) return d;
    }
  };
  let inv = 10000;
  const push = (date: Date, vendor: string, amount: number, ref?: string) => {
    rows.push([date.toISOString().slice(0, 10), vendor, amount.toFixed(2), ref ?? `INV-${inv++}`]);
  };
  // Legitimate activity: log-uniform amounts across 10 – 100,000 (Benford-conforming)
  for (let i = 0; i < 1400; i++) {
    const amount = Math.pow(10, 1 + rand() * 4);
    push(pickWeekday(), SAMPLE_VENDORS[Math.floor(rand() * SAMPLE_VENDORS.length)], Math.round(amount * 100) / 100);
  }
  // Planted: payments split just under the 10,000 approval limit
  for (let i = 0; i < 28; i++) push(pickWeekday(), "Willow Consulting Group", 9500 + Math.round(rand() * 49900) / 100);
  // Planted: exact duplicate payments
  for (let i = 0; i < 6; i++) {
    const r = rows[Math.floor(rand() * 1400)];
    rows.push([r[0], r[1], r[2], `INV-${inv++}`]);
  }
  // Planted: reused invoice numbers
  for (let i = 0; i < 4; i++) {
    const r = rows[Math.floor(rand() * 1400)];
    push(pickWeekday(), r[1], Math.round(Math.pow(10, 2 + rand() * 2) * 100) / 100, r[3]);
  }
  // Planted: round-sum payments to a new vendor, some on weekends
  for (let i = 0; i < 12; i++) {
    let d = pickWeekday();
    if (i % 3 === 0) d = new Date(d.getTime() + (6 - d.getUTCDay()) * 86400000); // move to Saturday
    push(d, "Apex Advisory Partners", (2 + Math.floor(rand() * 7)) * 1000);
  }
  // Planted: extreme outliers
  push(pickWeekday(), "Quartz Data Services", 1_850_000);
  push(pickWeekday(), "Apex Advisory Partners", 2_400_000);

  // Shuffle so planted rows aren't clustered at the end
  for (let i = rows.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return ["date,vendor,amount,invoice_id", ...rows.map((r) => r.map(esc).join(","))].join("\n");
}

/** Serialize flagged transactions to CSV for export. */
export function flaggedToCsv(flagged: FlaggedTransaction[], headers: string[]): string {
  const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  // Prefix formula-like cells to prevent CSV injection when opened in spreadsheets.
  const safe = (v: string) => esc(/^[=+\-@\t\r]/.test(v) && !/^-?\d/.test(v) ? `'${v}` : v);
  const out = [["row", "risk_score", "flags", "reasons", ...headers].map(safe).join(",")];
  for (const f of flagged) {
    out.push(
      [
        String(f.tx.row),
        String(f.score),
        f.flags.map((x) => TEST_LABELS[x.test]).join("; "),
        f.flags.map((x) => x.reason).join(" | "),
        ...headers.map((h) => f.tx.raw[h] ?? ""),
      ]
        .map(safe)
        .join(","),
    );
  }
  return out.join("\n");
}
