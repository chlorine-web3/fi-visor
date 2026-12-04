"use client";

import { useMemo, useState } from "react";
import { Button, Card, ErrorList, StatusBadge, StatusIcon, fmtInput, toNumber, type Tone } from "@/components/ui";
import { fmtNumber } from "@/lib/format";
import {
  altmanZ2,
  beneish,
  BENEISH_GREY,
  BENEISH_THRESHOLD,
  FIELD_LABELS,
  FIELD_ORDER,
  SAMPLE_CUR,
  SAMPLE_PREV,
  statementRedFlags,
  validateYear,
  type YearFigures,
} from "@/lib/statements";

type YearForm = Record<keyof YearFigures, string>;

const toForm = (y: YearFigures): YearForm => Object.fromEntries(FIELD_ORDER.map((k) => [k, fmtInput(String(y[k]))])) as YearForm;
const emptyForm = (): YearForm => Object.fromEntries(FIELD_ORDER.map((k) => [k, ""])) as YearForm;
const fromForm = (f: YearForm): YearFigures => Object.fromEntries(FIELD_ORDER.map((k) => [k, toNumber(f[k])])) as unknown as YearFigures;

/** Optional fields default to 0 when left blank. */
const OPTIONAL: (keyof YearFigures)[] = ["securities"];

const HINTS: Partial<Record<keyof YearFigures, string>> = {
  securities: "Leave blank if none",
  netIncome: "From continuing operations",
};

export function StatementAnalyzer() {
  const [cur, setCur] = useState<YearForm>(() => toForm(SAMPLE_CUR));
  const [prev, setPrev] = useState<YearForm>(() => toForm(SAMPLE_PREV));

  const fill = (f: YearForm): YearForm => {
    const out = { ...f };
    for (const k of OPTIONAL) if (out[k].trim() === "") out[k] = "0";
    return out;
  };
  const curY = useMemo(() => fromForm(fill(cur)), [cur]);
  const prevY = useMemo(() => fromForm(fill(prev)), [prev]);
  const errors = useMemo(() => [...validateYear(curY, "Current year"), ...validateYear(prevY, "Prior year")], [curY, prevY]);

  const result = useMemo(() => {
    if (errors.length) return null;
    return { b: beneish(curY, prevY), z: altmanZ2(curY), flags: statementRedFlags(curY, prevY) };
  }, [errors, curY, prevY]);

  const mTone: Tone = !result ? "neutral" : result.b.zone === "likely" ? "bad" : result.b.zone === "grey" ? "warn" : "good";
  const mLabel = !result ? "" : result.b.zone === "likely" ? "Likely manipulator" : result.b.zone === "grey" ? "Grey zone" : "Unlikely manipulator";
  const zTone: Tone = !result ? "neutral" : result.z.zone === "safe" ? "good" : result.z.zone === "grey" ? "warn" : result.z.zone === "distress" ? "bad" : "neutral";
  const zLabel = !result ? "" : { safe: "Safe zone", grey: "Grey zone", distress: "Distress zone", na: "Not computable" }[result.z.zone];

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold">Financial statements</h2>
            <p className="text-sm text-ink-2">Two consecutive fiscal years, same currency. Results update as you type.</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setCur(toForm(SAMPLE_CUR));
                setPrev(toForm(SAMPLE_PREV));
              }}
            >
              Example
            </Button>
            <Button
              onClick={() => {
                setCur(emptyForm());
                setPrev(emptyForm());
              }}
            >
              Clear
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-xs text-ink-2">
                <th scope="col" className="pb-2 font-medium">Line item</th>
                <th scope="col" className="w-44 pb-2 pl-2 font-medium">Prior year</th>
                <th scope="col" className="w-44 pb-2 pl-2 font-medium">Current year</th>
              </tr>
            </thead>
            <tbody>
              {FIELD_ORDER.map((k) => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal">
                    {FIELD_LABELS[k]}
                    {HINTS[k] && <span className="block text-xs text-ink-2">{HINTS[k]}</span>}
                  </th>
                  {(
                    [
                      [prev, setPrev, "prior"],
                      [cur, setCur, "current"],
                    ] as const
                  ).map(([form, set, which]) => (
                    <td key={which} className="py-1.5 pl-2">
                      <input
                        aria-label={`${FIELD_LABELS[k]}, ${which} year`}
                        inputMode="decimal"
                        autoComplete="off"
                        value={form[k]}
                        onChange={(e) => {
                          const v = e.target.value;
                          set((s) => ({ ...s, [k]: v }));
                        }}
                        onBlur={() => set((s) => ({ ...s, [k]: fmtInput(s[k]) }))}
                        className="tabular w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-right"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div aria-live="polite" className="space-y-6">
        {!result ? (
          <Card>
            <ErrorList errors={errors} />
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-ink-2">Beneish M-Score</p>
                    <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">{result.b.mScore.toFixed(2)}</p>
                  </div>
                  <StatusBadge tone={mTone}>{mLabel}</StatusBadge>
                </div>
                <p className="mt-3 text-sm text-ink-2">
                  Above {BENEISH_THRESHOLD} suggests earnings manipulation; {BENEISH_GREY} to {BENEISH_THRESHOLD} is a grey zone. The model
                  correctly identified about half of known manipulators in the original study, with some false positives — treat it as a
                  reason to investigate.
                </p>
                {result.b.fallbacks.length > 0 && (
                  <p className="mt-2 flex gap-2 text-sm">
                    <StatusIcon tone="warn" size={14} />
                    <span>
                      {result.b.fallbacks.join(", ")} could not be computed (division by zero) and {result.b.fallbacks.length === 1 ? "was" : "were"} set
                      to a neutral value.
                    </span>
                  </p>
                )}
              </Card>
              <Card>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-ink-2">Altman Z″-Score (current year)</p>
                    <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">{result.z.z === null ? "—" : result.z.z.toFixed(2)}</p>
                  </div>
                  <StatusBadge tone={zTone}>{zLabel}</StatusBadge>
                </div>
                <p className="mt-3 text-sm text-ink-2">
                  Bankruptcy-risk model for private and non-manufacturing companies. Above 2.6 is safe, 1.1–2.6 grey, below 1.1 distress.
                </p>
                <dl className="tabular mt-3 grid grid-cols-2 gap-y-1 text-sm">
                  <dt className="text-ink-2">Working capital / assets</dt>
                  <dd className="text-right">{fmtNumber(result.z.x1, 3)}</dd>
                  <dt className="text-ink-2">Retained earnings / assets</dt>
                  <dd className="text-right">{fmtNumber(result.z.x2, 3)}</dd>
                  <dt className="text-ink-2">EBIT / assets</dt>
                  <dd className="text-right">{fmtNumber(result.z.x3, 3)}</dd>
                  <dt className="text-ink-2">Book equity / liabilities</dt>
                  <dd className="text-right">{fmtNumber(result.z.x4, 3)}</dd>
                </dl>
              </Card>
            </div>

            <Card>
              <h2 className="mb-3 text-2xl font-semibold">Red flags</h2>
              {result.flags.length === 0 ? (
                <p className="flex items-center gap-2 text-sm">
                  <StatusIcon tone="good" size={14} /> No statement-level red flags found.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.flags.map((f) => (
                    <li key={f.text} className="flex gap-2 text-sm">
                      <span className="mt-0.5">
                        <StatusIcon tone={f.severity === "high" ? "bad" : "warn"} size={14} />
                      </span>
                      {f.text}
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <h2 className="mb-1 text-2xl font-semibold">Beneish indices</h2>
              <p className="mb-3 text-sm text-ink-2">
                Compared with the average values Beneish (1999) found for manipulating and non-manipulating companies.
              </p>
              <div className="overflow-x-auto">
                <table className="tabular w-full min-w-[640px] text-sm">
                  <thead className="text-left text-xs text-ink-2">
                    <tr>
                      <th scope="col" className="pb-2 font-medium">Index</th>
                      <th scope="col" className="pb-2 text-right font-medium">Value</th>
                      <th scope="col" className="pb-2 text-right font-medium">Non-manipulators</th>
                      <th scope="col" className="pb-2 text-right font-medium">Manipulators</th>
                      <th scope="col" className="pb-2 pl-4 font-medium">What it signals</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.b.indices.map((i) => (
                      <tr key={i.key} className="border-t border-line align-top">
                        <th scope="row" className="py-2 pr-2 text-left font-medium">
                          {i.key}
                          <span className="block text-xs font-normal text-ink-2">{i.name}</span>
                        </th>
                        <td className="py-2 text-right">
                          <span className="inline-flex items-center gap-1.5">
                            {i.flagged && <StatusIcon tone="bad" size={12} />}
                            {i.value === null ? "n/a" : i.value.toFixed(3)}
                          </span>
                          {i.flagged && <span className="block text-xs text-ink-2">at/above manipulator mean</span>}
                        </td>
                        <td className="py-2 text-right text-ink-2">{i.nonManipulatorMean.toFixed(3)}</td>
                        <td className="py-2 text-right text-ink-2">{i.manipulatorMean.toFixed(3)}</td>
                        <td className="py-2 pl-4 text-ink-2">{i.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
