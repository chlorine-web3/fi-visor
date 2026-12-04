"use client";

import Papa from "papaparse";
import { useId, useMemo, useRef, useState } from "react";
import { BenfordChart } from "@/components/BenfordChart";
import { useDict, useLang } from "@/components/LangProvider";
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
  testLabels,
  type BenfordConformity,
  type ColumnMapping,
  type Severity,
  type TestKey,
} from "@/lib/fraud";
import { useStickyState } from "@/lib/useStickyState";

interface Dataset {
  name: string | null; // null = the built-in synthetic sample
  headers: string[];
  rows: Record<string, string>[];
  parseWarnings: number;
}

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const TABLE_LIMIT = 200;

const SEV_TONE: Record<Severity, Tone> = { high: "bad", medium: "serious", low: "warn" };
const BENFORD_TONE: Record<BenfordConformity, Tone> = {
  close: "good",
  acceptable: "good",
  marginal: "warn",
  nonconformity: "bad",
  insufficient: "neutral",
};

export function FraudScanner() {
  const lang = useLang();
  const t = useDict();
  const f = t.fraud;
  const TEST_LABELS = testLabels(lang);
  const [data, setData] = useStickyState<Dataset | null>("fraud-data", () => null);
  const [mapping, setMapping] = useStickyState<ColumnMapping>("fraud-mapping", () => ({ amount: "", date: "", vendor: "", ref: "" }));
  const [thresholdText, setThresholdText] = useStickyState("fraud-thresholds", () => DEFAULT_SCAN_OPTIONS.thresholds.join(", "));
  const [bandText, setBandText] = useStickyState("fraud-band", () => String(DEFAULT_SCAN_OPTIONS.thresholdBandPct));
  const [filter, setFilter] = useStickyState<TestKey | "all">("fraud-filter", () => "all");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const uid = useId(); // unique per instance: hidden pages stay in the DOM, so fixed ids would collide

  function accept(name: string | null, result: Papa.ParseResult<Record<string, string>>) {
    const headers = (result.meta.fields ?? []).filter((h) => h !== "");
    if (headers.length === 0 || result.data.length === 0) {
      setLoadError(f.errNoRows);
      setData(null);
      return;
    }
    const m = guessMapping(headers);
    setMapping(m);
    setData({ name, headers, rows: result.data, parseWarnings: result.errors.length });
    setFilter("all");
    setLoadError(m.amount ? null : f.errNoAmount);
  }

  function loadFile(file: File) {
    setLoadError(null);
    if (file.size > MAX_FILE_BYTES) {
      setLoadError(f.errTooBig);
      return;
    }
    if (!/\.(csv|txt|tsv)$/i.test(file.name) && file.type && !/csv|text/i.test(file.type)) {
      setLoadError(f.errNotCsv);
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
        setLoadError(f.errRead(err.message));
      },
    });
  }

  function loadSample() {
    setLoadError(null);
    const res = Papa.parse<Record<string, string>>(generateSampleCsv(), { header: true, skipEmptyLines: "greedy" });
    accept(null, res);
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
  if (!Number.isFinite(band) || band <= 0 || band > 50) optionErrors.push(f.errBand);

  const built = useMemo(() => (data && mapping.amount ? buildTransactions(data.rows, mapping) : null), [data, mapping]);
  const bandValid = Number.isFinite(band) && band > 0 && band <= 50;
  const result = useMemo(
    () => (built && bandValid ? scanTransactions(built.transactions, { thresholds, thresholdBandPct: band }, lang) : null),
    [built, thresholds, band, bandValid, lang],
  );

  const visible = useMemo(() => {
    if (!result) return [];
    return filter === "all" ? result.flagged : result.flagged.filter((r) => r.flags.some((x) => x.test === filter));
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
            const file = e.dataTransfer.files?.[0];
            if (file) loadFile(file);
          }}
          className={`rounded-lg border-2 border-dashed transition-colors ${dragOver ? "border-accent bg-surface-2" : "border-line"} ${
            data ? "flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between" : "flex flex-col items-center justify-center gap-3 px-4 py-8 text-center"
          }`}
        >
          {data ? (
            <p className="min-w-0 text-sm">
              <span className="text-ink-2">{loading ? f.reading : f.loaded}: </span>
              <span className="break-all font-medium">{data.name ?? f.sampleName}</span>
              <span className="text-ink-2"> · {f.rows(fmtNumber(data.rows.length, 0))}</span>
            </p>
          ) : (
            <>
              <p className="font-medium">{loading ? f.reading : f.drop}</p>
              <p className="max-w-xl text-sm text-ink-2">{f.dropHelp}</p>
            </>
          )}
          <div className={`flex flex-wrap gap-2 ${data ? "" : "justify-center"}`}>
            <Button variant={data ? "secondary" : "primary"} onClick={() => fileInput.current?.click()} disabled={loading}>
              {data ? f.replace : f.choose}
            </Button>
            <Button onClick={loadSample} disabled={loading}>
              {t.common.loadExample}
            </Button>
            <Button onClick={() => downloadText("fivisor-template.csv", "date,vendor,amount,invoice_id\n2026-01-15,Example Supplier,1250.00,INV-1001\n")}>
              {f.template}
            </Button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept=".csv,.txt,.tsv,text/csv"
            className="sr-only"
            tabIndex={-1}
            aria-label={f.choose}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadFile(file);
              e.target.value = "";
            }}
          />
        </div>
        {loadError && (
          <div className="mt-4">
            <ErrorList errors={[loadError]} title={t.common.fixErrors} />
          </div>
        )}
      </Card>

      {data && (
        <Card>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">{f.columnsTitle}</h2>
            {data.parseWarnings > 0 && <p className="text-sm text-ink-2">{f.parseWarnings(data.parseWarnings)}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["amount", f.mapAmount],
                ["date", f.mapDate],
                ["vendor", f.mapVendor],
                ["ref", f.mapRef],
              ] as [keyof ColumnMapping, string][]
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <label htmlFor={`${uid}-map-${key}`} className="block text-sm font-medium">
                  {label}
                </label>
                <select
                  id={`${uid}-map-${key}`}
                  value={mapping[key]}
                  onChange={(e) => {
                    setMapping((m) => ({ ...m, [key]: e.target.value }));
                    if (key === "amount" && e.target.value) setLoadError(null);
                  }}
                  className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                >
                  <option value="">{key === "amount" ? f.chooseColumn : f.notUsed}</option>
                  {data.headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div className="space-y-1">
              <label htmlFor={`${uid}-thresholds`} className="block text-sm font-medium">
                {f.limits}
              </label>
              <input
                id={`${uid}-thresholds`}
                value={thresholdText}
                onChange={(e) => setThresholdText(e.target.value)}
                className="tabular min-h-11 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
                aria-describedby={`${uid}-thresholds-hint`}
              />
              <p id={`${uid}-thresholds-hint`} className="text-xs text-ink-2">
                {f.limitsHint}
              </p>
            </div>
            <div className="space-y-1">
              <label htmlFor={`${uid}-band`} className="block text-sm font-medium">
                {f.band}
              </label>
              <div className="flex items-center rounded-lg border border-line bg-surface focus-within:outline-2 focus-within:outline-accent">
                <input
                  id={`${uid}-band`}
                  inputMode="decimal"
                  value={bandText}
                  onChange={(e) => setBandText(e.target.value)}
                  className="tabular min-h-11 w-full bg-transparent px-3 py-2 text-sm outline-none"
                />
                <span className="pr-3 text-sm text-ink-2">%</span>
              </div>
            </div>
          </div>
          {optionErrors.length > 0 && (
            <div className="mt-4">
              <ErrorList errors={optionErrors} title={t.common.fixErrors} />
            </div>
          )}
          {built && (built.skipped > 0 || built.unparsedDates > 0) && (
            <p className="mt-4 flex items-start gap-2 text-sm text-ink-2">
              <StatusIcon tone="warn" size={14} />
              <span>
                {built.skipped > 0 && f.skipped(fmtNumber(built.skipped, 0))}
                {built.unparsedDates > 0 && f.unparsedDates(fmtNumber(built.unparsedDates, 0))}
              </span>
            </p>
          )}
          {built && mapping.date && built.dateOrder === "DMY" && (
            <p className="mt-2 text-sm text-ink-2">{f.dmy}</p>
          )}
        </Card>
      )}

      {result && result.total === 0 && (
        <Card>
          <ErrorList errors={[f.errNoUsable]} title={t.common.fixErrors} />
        </Card>
      )}

      {result && result.total > 0 && (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <p className="text-sm text-ink-2">{f.riskTitle}</p>
              <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">
                {result.riskScore}
                <span className="text-xl font-normal text-ink-2"> / 100</span>
              </p>
              <div className="my-3">
                <ScoreMeter value={result.riskScore} tone={riskTone} label={f.riskTitle} />
              </div>
              <StatusBadge tone={riskTone}>{f.riskLevels[result.riskLabel]}</StatusBadge>
              <dl className="tabular mt-4 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                <dt className="text-ink-2">{f.transactions}</dt>
                <dd className="text-right">{fmtNumber(result.total, 0)}</dd>
                <dt className="text-ink-2">{f.totalValue}</dt>
                <dd className="text-right">{fmtMoney(result.totalAmount)}</dd>
                <dt className="text-ink-2">{f.flaggedRows}</dt>
                <dd className="text-right">
                  {fmtNumber(result.flagged.length, 0)} ({fmtPct((result.flagged.length / result.total) * 100)})
                </dd>
              </dl>
            </Card>
            <Card className="lg:col-span-2">
              <h2 className="text-2xl font-semibold">{f.testsTitle}</h2>
              <p className="mb-3 text-sm text-ink-2">{f.testsHint}</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(TEST_LABELS) as TestKey[]).map((k) => {
                  const n = result.counts[k];
                  const active = filter === k;
                  const unavailable =
                    (k === "weekend" && !mapping.date) || (k === "duplicateRef" && !mapping.ref) || (k === "duplicate" && !mapping.date && !mapping.vendor);
                  return (
                    <li key={k}>
                      <button
                        type="button"
                        onClick={() => setFilter(filter === k ? "all" : k)}
                        disabled={unavailable || n === 0}
                        aria-pressed={active}
                        className={`group flex h-full w-full items-start gap-2 rounded-lg border p-3 text-left text-sm transition-colors enabled:cursor-pointer enabled:hover:border-accent enabled:hover:bg-surface-2 disabled:cursor-default ${
                          active ? "border-accent bg-surface-2 ring-1 ring-accent" : "border-line"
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
                            {unavailable ? f.needColumn[k === "weekend" ? "date" : k === "duplicateRef" ? "ref" : "dateOrVendor"] : f.testHelp[k]}
                          </span>
                          {!unavailable && n > 0 && (
                            <span className="mt-1.5 block text-xs font-semibold text-accent">
                              {active ? `✓ ${f.filterOn}` : `${f.filterOff} →`}
                            </span>
                          )}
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
                <h2 className="text-2xl font-semibold">{f.benfordTitle}</h2>
                <p className="max-w-2xl text-sm text-ink-2">{f.benfordIntro}</p>
              </div>
              <StatusBadge tone={BENFORD_TONE[result.benford.conformity]}>{f.benford[result.benford.conformity].label}</StatusBadge>
            </div>
            <p className="mb-4 text-sm">
              {result.benford.conformity === "insufficient" ? f.benford.insufficient.text(BENFORD_MIN_N) : f.benford[result.benford.conformity].text}
            </p>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <BenfordChart digits={result.benford.digits} />
              <div className="space-y-3">
                <dl className="tabular grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-ink-2">{f.amountsTested}</dt>
                  <dd className="text-right">{fmtNumber(result.benford.n, 0)}</dd>
                  <dt className="text-ink-2">{f.mad}</dt>
                  <dd className="text-right">{result.benford.mad.toFixed(4)}</dd>
                  <dt className="text-ink-2">{f.chi(CHI2_CRITICAL_8DF_05)}</dt>
                  <dd className="text-right">{result.benford.chiSquare.toFixed(1)}</dd>
                </dl>
                <div className="overflow-hidden rounded-lg border border-line">
                  <table className="tabular w-full text-right text-xs">
                    <caption className="sr-only">{f.freqCaption}</caption>
                    <thead className="bg-surface-2 text-ink-2">
                      <tr>
                        <th scope="col" className="px-2 py-1.5 text-left font-medium">{t.chart.digit}</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">{f.count}</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">{t.chart.observed}</th>
                        <th scope="col" className="px-2 py-1.5 font-medium">{t.chart.expectedShort}</th>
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
                  <StatusIcon tone="warn" size={10} /> {f.significant}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold">{f.flaggedTitle}</h2>
                <p className="text-sm text-ink-2">
                  {filter === "all" ? f.allFlags : TEST_LABELS[filter]} · {f.flaggedSummary(fmtNumber(visible.length, 0))}
                  {visible.length > TABLE_LIMIT && ` · ${f.showingFirst(TABLE_LIMIT)}`}
                </p>
              </div>
              <div className="flex gap-2">
                {filter !== "all" && <Button onClick={() => setFilter("all")}>{f.showAll}</Button>}
                <Button
                  variant="primary"
                  disabled={visible.length === 0}
                  onClick={() => downloadText("fivisor-flagged.csv", flaggedToCsv(visible, data!.headers))}
                >
                  {f.exportCsv}
                </Button>
              </div>
            </div>
            {visible.length === 0 ? (
              <p className="flex items-center gap-2 text-sm">
                <StatusIcon tone="good" size={14} /> {f.noneFlagged}
              </p>
            ) : (
              <div className="max-h-[32rem] overflow-auto rounded-lg border border-line">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-surface-2 text-left text-xs text-ink-2">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">{f.row}</th>
                      {mapping.date && <th scope="col" className="px-3 py-2 font-medium">{f.mapDate}</th>}
                      {mapping.vendor && <th scope="col" className="px-3 py-2 font-medium">{f.vendor}</th>}
                      {mapping.ref && <th scope="col" className="px-3 py-2 font-medium">{f.reference}</th>}
                      <th scope="col" className="px-3 py-2 text-right font-medium">{f.amount}</th>
                      <th scope="col" className="min-w-56 px-3 py-2 font-medium">{f.why}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.slice(0, TABLE_LIMIT).map((r) => (
                      <tr key={r.tx.row} className="border-t border-line align-top">
                        <td className="tabular px-3 py-2 text-ink-2">{r.tx.row}</td>
                        {mapping.date && <td className="tabular whitespace-nowrap px-3 py-2">{r.tx.raw[mapping.date]}</td>}
                        {mapping.vendor && <td className="px-3 py-2">{r.tx.vendor}</td>}
                        {mapping.ref && <td className="px-3 py-2">{r.tx.ref}</td>}
                        <td className="tabular whitespace-nowrap px-3 py-2 text-right">{r.tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="px-3 py-2">
                          <ul className="space-y-1">
                            {r.flags.map((fl) => (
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
            <p className="mt-3 text-xs text-ink-2">{f.rowNote}</p>
          </Card>
        </>
      )}
    </div>
  );
}
