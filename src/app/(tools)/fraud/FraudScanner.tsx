"use client";

import Papa from "papaparse";
import { useMemo, useRef, useState } from "react";
import { BenfordChart } from "@/components/BenfordChart";
import { Button, Card, ErrorList, ScoreMeter, StatusBadge, StatusIcon, downloadText, toNumber, type Tone } from "@/components/ui";
import { fmtMoney, fmtNumber, fmtPct } from "@/lib/format";
import {
  BENFORD_MIN_N,
  buildTransactions,
  CHI2_CRITICAL_8DF_05,
  DEFAULT_SCAN_OPTIONS,
  flaggedToCsv,
  generateSampleCsv,
  guessMapping,
  scanTransactions,
  TEST_LABELS,
  type BenfordConformity,
  type ColumnMapping,
  type Severity,
  type TestKey,
} from "@/lib/fraud";

interface Dataset {
  name: string;
  headers: string[];
  rows: Record<string, string>[];
  parseWarnings: number;
}

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const TABLE_LIMIT = 200;

const SEV_TONE: Record<Severity, Tone> = { high: "bad", medium: "serious", low: "warn" };
const BENFORD_TEXT: Record<BenfordConformity, { tone: Tone; label: string; text: string }> = {
  close: { tone: "good", label: "Close conformity", text: "Digit frequencies match what naturally occurring amounts look like." },
  acceptable: { tone: "good", label: "Acceptable conformity", text: "Minor deviations, typical of real-world ledgers." },
  marginal: { tone: "warn", label: "Marginal conformity", text: "Noticeable deviation — review the digits marked as significant." },
  nonconformity: { tone: "bad", label: "Nonconformity", text: "Amounts do not follow Benford's Law. This can indicate invented or manipulated figures — or a ledger dominated by fixed prices, fees or capped amounts." },
  insufficient: { tone: "neutral", label: "Not enough data", text: `Benford analysis needs at least ${BENFORD_MIN_N} amounts of 10 or more.` },
};

const TEST_HELP: Record<TestKey, string> = {
  duplicate: "Same amount, date and vendor — possible double payment.",
  duplicateRef: "Same invoice or reference number used more than once.",
  threshold: "Amount sits just under an approval limit — possible split payments.",
  outlier: "Far larger than the typical transaction.",
  round: "Exact multiple of 1,000 — common in estimates and fabricated entries.",
  weekend: "Recorded on a Saturday or Sunday.",
};

export function FraudScanner() {
  const [data, setData] = useState<Dataset | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({ amount: "", date: "", vendor: "", ref: "" });
  const [thresholdText, setThresholdText] = useState(DEFAULT_SCAN_OPTIONS.thresholds.join(", "));
  const [bandText, setBandText] = useState(String(DEFAULT_SCAN_OPTIONS.thresholdBandPct));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [filter, setFilter] = useState<TestKey | "all">("all");
  const fileInput = useRef<HTMLInputElement>(null);

  function accept(name: string, result: Papa.ParseResult<Record<string, string>>) {
    const headers = (result.meta.fields ?? []).filter((h) => h !== "");
    if (headers.length === 0 || result.data.length === 0) {
      setLoadError("No rows found. The file needs a header row followed by at least one transaction.");
      setData(null);
      return;
    }
    const m = guessMapping(headers);
    setMapping(m);
    setData({ name, headers, rows: result.data, parseWarnings: result.errors.length });
    setFilter("all");
    setLoadError(m.amount ? null : "Could not detect an amount column — choose it below.");
  }

  function loadFile(file: File) {
    setLoadError(null);
    if (file.size > MAX_FILE_BYTES) {
      setLoadError("File is larger than 50 MB. Split it into smaller files.");
      return;
    }
    if (!/\.(csv|txt|tsv)$/i.test(file.name) && file.type && !/csv|text/i.test(file.type)) {
      setLoadError("Please choose a CSV file (export from Excel or your accounting system as CSV).");
      return;
    }
    setLoading(true);
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.trim(),
      complete: (res) => {
        setLoading(false);
        accept(file.name, res);
      },
      error: (err) => {
        setLoading(false);
        setLoadError(`Could not read the file: ${err.message}`);
      },
    });
  }

  function loadSample() {
    setLoadError(null);
    const res = Papa.parse<Record<string, string>>(generateSampleCsv(), { header: true, skipEmptyLines: "greedy" });
    accept("sample-ledger.csv (synthetic)", res);
  }

  const thresholds = useMemo(
    () =>
      thresholdText
        .split(/[;,\s]+/)
        .map((s) => toNumber(s))
        .filter((n) => Number.isFinite(n) && n > 0),
    [thresholdText],
  );
  const band = toNumber(bandText);
  const optionErrors: string[] = [];
  if (!Number.isFinite(band) || band <= 0 || band > 50) optionErrors.push("Threshold band must be between 0 and 50%.");

  const built = useMemo(() => (data && mapping.amount ? buildTransactions(data.rows, mapping) : null), [data, mapping]);
  const bandValid = Number.isFinite(band) && band > 0 && band <= 50;
  const result = useMemo(
    () => (built && bandValid ? scanTransactions(built.transactions, { thresholds, thresholdBandPct: band }) : null),
    [built, thresholds, band, bandValid],
  );

  const visible = useMemo(() => {
    if (!result) return [];
    return filter === "all" ? result.flagged : result.flagged.filter((f) => f.flags.some((x) => x.test === filter));
  }, [result, filter]);

  const riskTone: Tone = !result ? "neutral" : result.riskScore >= 60 ? "bad" : result.riskScore >= 35 ? "serious" : result.riskScore >= 15 ? "warn" : "good";

  return (
    <div className="space-y-6">
      <Card>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) loadFile(f);
          }}
          className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragOver ? "border-accent bg-surface-2" : "border-line"
          }`}
        >
          <p className="font-medium">{loading ? "Reading file…" : "Drop a CSV ledger here"}</p>
          <p className="max-w-xl text-sm text-ink-2">
            One row per transaction with a header row. An amount column is required; date, vendor/payee and invoice/reference
            columns enable more tests. The file is processed in your browser and never uploaded.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="primary" onClick={() => fileInput.current?.click()} disabled={loading}>
              Choose CSV file
            </Button>
            <Button onClick={loadSample} disabled={loading}>
              Try sample data
            </Button>
            <Button onClick={() => downloadText("fivisor-template.csv", "date,vendor,amount,invoice_id\n2026-01-15,Example Supplier,1250.00,INV-1001\n")}>
              Download template
            </Button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,.txt,.tsv,text/csv"
            className="sr-only"
            aria-label="Choose CSV file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadFile(f);
              e.target.value = "";
            }}
          />
        </div>
        {loadError && (
          <div className="mt-4">
            <ErrorList errors={[loadError]} />
          </div>
        )}
      </Card>

      {data && (
        <Card>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">Columns &amp; settings</h2>
            <p className="text-sm text-ink-2">
              {data.name} · {fmtNumber(data.rows.length, 0)} rows
              {data.parseWarnings > 0 && ` · ${data.parseWarnings} row(s) with formatting issues (e.g. missing or extra fields)`}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["amount", "Amount (required)"],
                ["date", "Date"],
                ["vendor", "Vendor / payee"],
                ["ref", "Invoice / reference"],
              ] as [keyof ColumnMapping, string][]
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <label htmlFor={`map-${key}`} className="block text-sm font-medium">
                  {label}
                </label>
                <select
                  id={`map-${key}`}
                  value={mapping[key]}
                  onChange={(e) => {
                    setMapping((m) => ({ ...m, [key]: e.target.value }));
                    if (key === "amount" && e.target.value) setLoadError(null);
                  }}
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                >
                  <option value="">{key === "amount" ? "Choose a column…" : "— not used —"}</option>
                  {data.headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div className="space-y-1">
              <label htmlFor="thresholds" className="block text-sm font-medium">
                Approval limits
              </label>
              <input
                id="thresholds"
                value={thresholdText}
                onChange={(e) => setThresholdText(e.target.value)}
                className="tabular w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                aria-describedby="thresholds-hint"
              />
              <p id="thresholds-hint" className="text-xs text-ink-2">
                Comma-separated, e.g. 10000, 5000
              </p>
            </div>
            <div className="space-y-1">
              <label htmlFor="band" className="block text-sm font-medium">
                “Just below” band
              </label>
              <div className="flex items-center rounded-lg border border-line bg-surface">
                <input
                  id="band"
                  inputMode="decimal"
                  value={bandText}
                  onChange={(e) => setBandText(e.target.value)}
                  className="tabular w-full bg-transparent px-3 py-2 text-sm outline-none"
                />
                <span className="pr-3 text-sm text-ink-2">%</span>
              </div>
            </div>
          </div>
          {optionErrors.length > 0 && (
            <div className="mt-4">
              <ErrorList errors={optionErrors} />
            </div>
          )}
          {built && (built.skipped > 0 || built.unparsedDates > 0) && (
            <p className="mt-4 flex items-start gap-2 text-sm text-ink-2">
              <StatusIcon tone="warn" size={14} />
              <span>
                {built.skipped > 0 && `${fmtNumber(built.skipped, 0)} row(s) skipped because the amount was blank or not a number. `}
                {built.unparsedDates > 0 && `${fmtNumber(built.unparsedDates, 0)} date(s) could not be read and were ignored by date tests.`}
              </span>
            </p>
          )}
          {built && mapping.date && built.dateOrder === "DMY" && (
            <p className="mt-2 text-sm text-ink-2">Dates detected as day/month/year.</p>
          )}
        </Card>
      )}

      {result && result.total === 0 && (
        <Card>
          <ErrorList errors={["No usable transactions: the selected amount column has no numeric values."]} />
        </Card>
      )}

      {result && result.total > 0 && (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <p className="text-sm text-ink-2">Ledger risk score</p>
              <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">
                {result.riskScore}
                <span className="text-xl font-normal text-ink-2"> / 100</span>
              </p>
              <div className="my-3">
                <ScoreMeter value={result.riskScore} tone={riskTone} label="Ledger risk score" />
              </div>
              <StatusBadge tone={riskTone}>{result.riskLabel} risk</StatusBadge>
              <dl className="tabular mt-4 grid grid-cols-2 gap-y-1 text-sm">
                <dt className="text-ink-2">Transactions</dt>
                <dd className="text-right">{fmtNumber(result.total, 0)}</dd>
                <dt className="text-ink-2">Total value</dt>
                <dd className="text-right">{fmtMoney(result.totalAmount)}</dd>
                <dt className="text-ink-2">Flagged rows</dt>
                <dd className="text-right">
                  {fmtNumber(result.flagged.length, 0)} ({fmtPct((result.flagged.length / result.total) * 100)})
                </dd>
              </dl>
            </Card>
            <Card className="lg:col-span-2">
              <h2 className="mb-3 text-2xl font-semibold">Tests</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(TEST_LABELS) as TestKey[]).map((k) => {
                  const n = result.counts[k];
                  const unavailable =
                    (k === "weekend" && !mapping.date) || (k === "duplicateRef" && !mapping.ref) || (k === "duplicate" && !mapping.date && !mapping.vendor);
                  return (
                    <li key={k}>
                      <button
                        type="button"
                        onClick={() => setFilter(filter === k ? "all" : k)}
                        disabled={unavailable || n === 0}
                        aria-pressed={filter === k}
                        className={`flex w-full items-start gap-2 rounded-lg border p-3 text-left text-sm transition-colors enabled:hover:bg-surface-2 disabled:cursor-default ${
                          filter === k ? "border-accent bg-surface-2" : "border-line"
                        }`}
                      >
                        <span className="mt-0.5">
                          <StatusIcon tone={unavailable ? "neutral" : n === 0 ? "good" : k === "round" || k === "weekend" ? "warn" : "bad"} size={14} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex justify-between gap-2 font-medium">
                            {TEST_LABELS[k]}
                            <span className="tabular">{unavailable ? "—" : fmtNumber(n, 0)}</span>
                          </span>
                          <span className="block text-xs text-ink-2">
                            {unavailable ? `Map a ${k === "weekend" ? "date" : k === "duplicateRef" ? "reference" : "date or vendor"} column to run this test.` : TEST_HELP[k]}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {result.notes.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {result.notes.map((n) => (
                    <li key={n} className="flex gap-2 text-sm">
                      <span className="mt-0.5">
                        <StatusIcon tone="warn" size={14} />
                      </span>
                      {n}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold">Benford&apos;s Law — first digit</h2>
                <p className="max-w-2xl text-sm text-ink-2">
                  In naturally occurring financial data, about 30% of amounts start with 1 and under 5% start with 9. People inventing
                  numbers rarely reproduce this pattern.
                </p>
              </div>
              <StatusBadge tone={BENFORD_TEXT[result.benford.conformity].tone}>{BENFORD_TEXT[result.benford.conformity].label}</StatusBadge>
            </div>
            <p className="mb-4 text-sm">{BENFORD_TEXT[result.benford.conformity].text}</p>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <BenfordChart digits={result.benford.digits} />
              <div className="space-y-3">
                <dl className="tabular grid grid-cols-2 gap-y-1 text-sm">
                  <dt className="text-ink-2">Amounts tested (≥ 10)</dt>
                  <dd className="text-right">{fmtNumber(result.benford.n, 0)}</dd>
                  <dt className="text-ink-2">Mean absolute deviation</dt>
                  <dd className="text-right">{result.benford.mad.toFixed(4)}</dd>
                  <dt className="text-ink-2">Chi-square (critical {CHI2_CRITICAL_8DF_05})</dt>
                  <dd className="text-right">{result.benford.chiSquare.toFixed(1)}</dd>
                </dl>
                <div className="overflow-hidden rounded-lg border border-line">
                  <table className="tabular w-full text-right text-xs">
                    <caption className="sr-only">First-digit frequencies</caption>
                    <thead className="bg-surface-2 text-ink-2">
                      <tr>
                        <th scope="col" className="px-2 py-1.5 text-left font-medium">Digit</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">Count</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">Observed</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">Expected</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">z</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.benford.digits.map((d) => (
                        <tr key={d.digit} className="border-t border-line">
                          <th scope="row" className="px-2 py-1 text-left font-medium">{d.digit}</th>
                          <td className="px-2 py-1">{fmtNumber(d.count, 0)}</td>
                          <td className="px-2 py-1">{(d.observed * 100).toFixed(1)}%</td>
                          <td className="px-2 py-1">{(d.expected * 100).toFixed(1)}%</td>
                          <td className="px-2 py-1">
                            <span className="inline-flex items-center justify-end gap-1">
                              {d.significant && result.benford.conformity !== "insufficient" && <StatusIcon tone="warn" size={10} />}
                              {d.z.toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-ink-2">
                  <StatusIcon tone="warn" size={10} /> marks digits with a statistically significant deviation (z &gt; 1.96).
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold">Flagged transactions</h2>
                <p className="text-sm text-ink-2">
                  {filter === "all" ? "All flags" : TEST_LABELS[filter]} · {fmtNumber(visible.length, 0)} row(s), highest risk first
                  {visible.length > TABLE_LIMIT && ` · showing first ${TABLE_LIMIT}`}
                </p>
              </div>
              <div className="flex gap-2">
                {filter !== "all" && <Button onClick={() => setFilter("all")}>Show all flags</Button>}
                <Button
                  variant="primary"
                  disabled={visible.length === 0}
                  onClick={() => downloadText("fivisor-flagged.csv", flaggedToCsv(visible, data!.headers))}
                >
                  Export CSV
                </Button>
              </div>
            </div>
            {visible.length === 0 ? (
              <p className="flex items-center gap-2 text-sm">
                <StatusIcon tone="good" size={14} /> No transactions flagged.
              </p>
            ) : (
              <div className="max-h-[32rem] overflow-auto rounded-lg border border-line">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-surface-2 text-left text-xs text-ink-2">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">Row</th>
                      {mapping.date && <th scope="col" className="px-3 py-2 font-medium">Date</th>}
                      {mapping.vendor && <th scope="col" className="px-3 py-2 font-medium">Vendor</th>}
                      {mapping.ref && <th scope="col" className="px-3 py-2 font-medium">Reference</th>}
                      <th scope="col" className="px-3 py-2 text-right font-medium">Amount</th>
                      <th scope="col" className="px-3 py-2 font-medium">Why it was flagged</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.slice(0, TABLE_LIMIT).map((f) => (
                      <tr key={f.tx.row} className="border-t border-line align-top">
                        <td className="tabular px-3 py-2 text-ink-2">{f.tx.row}</td>
                        {mapping.date && <td className="tabular whitespace-nowrap px-3 py-2">{f.tx.raw[mapping.date]}</td>}
                        {mapping.vendor && <td className="px-3 py-2">{f.tx.vendor}</td>}
                        {mapping.ref && <td className="px-3 py-2">{f.tx.ref}</td>}
                        <td className="tabular whitespace-nowrap px-3 py-2 text-right">{f.tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="px-3 py-2">
                          <ul className="space-y-1">
                            {f.flags.map((fl) => (
                              <li key={fl.test} className="flex flex-wrap items-center gap-2">
                                <StatusBadge tone={SEV_TONE[fl.severity]}>{TEST_LABELS[fl.test]}</StatusBadge>
                                <span className="text-xs text-ink-2">{fl.reason}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-ink-2">Row numbers count data rows after the header (row 1 = first transaction).</p>
          </Card>
        </>
      )}
    </div>
  );
}
