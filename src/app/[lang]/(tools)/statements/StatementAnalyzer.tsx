"use client";

import { useMemo, useRef } from "react";
import { useDict, useLang } from "@/components/LangProvider";
import { ResultDock } from "@/components/ResultDock";
import { Button, Card, ErrorList, StatusBadge, StatusIcon, fmtInput, toNumber, type Tone } from "@/components/ui";
import { fmtNumber } from "@/lib/format";
import {
  altmanZ2,
  beneish,
  BENEISH_GREY,
  BENEISH_THRESHOLD,
  fieldLabels,
  FIELD_ORDER,
  SAMPLE_CUR,
  SAMPLE_PREV,
  statementRedFlags,
  validateYear,
  type YearFigures,
} from "@/lib/statements";
import { useStickyState } from "@/lib/useStickyState";

type YearForm = Record<keyof YearFigures, string>;

const toForm = (y: YearFigures): YearForm => Object.fromEntries(FIELD_ORDER.map((k) => [k, fmtInput(String(y[k]))])) as YearForm;
const emptyForm = (): YearForm => Object.fromEntries(FIELD_ORDER.map((k) => [k, ""])) as YearForm;
const fromForm = (f: YearForm): YearFigures => Object.fromEntries(FIELD_ORDER.map((k) => [k, toNumber(f[k])])) as unknown as YearFigures;

/** Optional fields default to 0 when left blank. */
const OPTIONAL: (keyof YearFigures)[] = ["securities"];

const fill = (f: YearForm): YearForm => {
  const out = { ...f };
  for (const k of OPTIONAL) if (out[k].trim() === "") out[k] = "0";
  return out;
};

export function StatementAnalyzer() {
  const lang = useLang();
  const t = useDict();
  const s = t.statements;
  const labels = fieldLabels(lang);
  const [cur, setCur] = useStickyState<YearForm>("statements-cur", () => toForm(SAMPLE_CUR));
  const [prev, setPrev] = useStickyState<YearForm>("statements-prev", () => toForm(SAMPLE_PREV));

  const resultsRef = useRef<HTMLDivElement>(null);
  const curY = useMemo(() => fromForm(fill(cur)), [cur]);
  const prevY = useMemo(() => fromForm(fill(prev)), [prev]);
  const { current: currentLabel, prior: priorLabel } = s;
  const errors = useMemo(
    () => [...validateYear(curY, currentLabel, lang), ...validateYear(prevY, priorLabel, lang)],
    [curY, prevY, currentLabel, priorLabel, lang],
  );

  const result = useMemo(() => {
    if (errors.length) return null;
    return { b: beneish(curY, prevY, lang), z: altmanZ2(curY), flags: statementRedFlags(curY, prevY, lang) };
  }, [errors, curY, prevY, lang]);

  const mTone: Tone = !result ? "neutral" : result.b.zone === "likely" ? "bad" : result.b.zone === "grey" ? "warn" : "good";
  const mLabel = result ? s.mZones[result.b.zone] : "";
  const zTone: Tone = !result ? "neutral" : result.z.zone === "safe" ? "good" : result.z.zone === "grey" ? "warn" : result.z.zone === "distress" ? "bad" : "neutral";
  const zLabel = result ? s.zZones[result.z.zone] : "";

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold">{s.formTitle}</h2>
            <p className="text-sm text-ink-2">{s.formHelp}</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setCur(toForm(SAMPLE_CUR));
                setPrev(toForm(SAMPLE_PREV));
              }}
            >
              {t.common.loadExample}
            </Button>
            <Button
              onClick={() => {
                setCur(emptyForm());
                setPrev(emptyForm());
              }}
            >
              {t.common.clear}
            </Button>
          </div>
        </div>
        {/* A table from sm up; on phones each row reflows to the label above its two inputs. */}
        <table className="w-full text-sm">
          <thead>
            <tr className="grid grid-cols-2 gap-x-2 text-left text-xs text-ink-2 sm:table-row">
              <th scope="col" className="hidden pb-2 font-medium sm:table-cell">
                {s.lineItem}
              </th>
              <th scope="col" className="pb-2 font-medium sm:w-44 sm:pl-2">
                {s.prior}
              </th>
              <th scope="col" className="pb-2 font-medium sm:w-44 sm:pl-2">
                {s.current}
              </th>
            </tr>
          </thead>
          <tbody>
            {FIELD_ORDER.map((k) => {
              const hint = k === "securities" || k === "netIncome" ? s.hints[k] : null;
              return (
                <tr key={k} className="grid grid-cols-2 gap-x-2 border-t border-line py-2 sm:table-row sm:py-0">
                  <th scope="row" className="col-span-2 pb-1.5 text-left font-normal sm:py-1.5 sm:pr-2">
                    {labels[k]}
                    {hint && <span className="block text-xs text-ink-2">{hint}</span>}
                  </th>
                  {(
                    [
                      [prev, setPrev, s.prior],
                      [cur, setCur, s.current],
                    ] as const
                  ).map(([form, set, year]) => (
                    <td key={year} className="sm:py-1.5 sm:pl-2">
                      <input
                        aria-label={s.inputLabel(labels[k], year)}
                        inputMode="decimal"
                        autoComplete="off"
                        value={form[k]}
                        onChange={(e) => {
                          const v = e.target.value;
                          set((st) => ({ ...st, [k]: v }));
                        }}
                        onBlur={() => set((st) => ({ ...st, [k]: fmtInput(st[k]) }))}
                        className="tabular min-h-11 w-full rounded-md border border-line bg-surface px-2.5 py-1.5 text-right focus-visible:outline-2 focus-visible:outline-accent sm:min-h-10"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      <div ref={resultsRef} tabIndex={-1} aria-live="polite" className="scroll-mt-24 space-y-6 outline-none">
        {!result ? (
          <Card>
            <ErrorList errors={errors} title={t.common.fixErrors} />
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <p className="text-sm text-ink-2">{s.mScore}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">{result.b.mScore.toFixed(2)}</p>
                  <StatusBadge tone={mTone}>{mLabel}</StatusBadge>
                </div>
                <p className="mt-3 text-sm text-ink-2">{s.mText(BENEISH_THRESHOLD, BENEISH_GREY)}</p>
                {result.b.fallbacks.length > 0 && (
                  <p className="mt-2 flex gap-2 text-sm">
                    <StatusIcon tone="warn" size={14} />
                    <span>{s.fallbacks(result.b.fallbacks.join(", "), result.b.fallbacks.length)}</span>
                  </p>
                )}
              </Card>
              <Card>
                <p className="text-sm text-ink-2">{s.zScore}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">{result.z.z === null ? "—" : result.z.z.toFixed(2)}</p>
                  <StatusBadge tone={zTone}>{zLabel}</StatusBadge>
                </div>
                <p className="mt-3 text-sm text-ink-2">{s.zText}</p>
                <dl className="tabular mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-ink-2">{s.x1}</dt>
                  <dd className="text-right">{fmtNumber(result.z.x1, 3)}</dd>
                  <dt className="text-ink-2">{s.x2}</dt>
                  <dd className="text-right">{fmtNumber(result.z.x2, 3)}</dd>
                  <dt className="text-ink-2">{s.x3}</dt>
                  <dd className="text-right">{fmtNumber(result.z.x3, 3)}</dd>
                  <dt className="text-ink-2">{s.x4}</dt>
                  <dd className="text-right">{fmtNumber(result.z.x4, 3)}</dd>
                </dl>
              </Card>
            </div>

            <Card>
              <h2 className="mb-3 text-2xl font-semibold">{s.flagsTitle}</h2>
              {result.flags.length === 0 ? (
                <p className="flex items-center gap-2 text-sm">
                  <StatusIcon tone="good" size={14} /> {s.noFlags}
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
              <h2 className="mb-1 text-2xl font-semibold">{s.indicesTitle}</h2>
              <p className="mb-3 text-sm text-ink-2">{s.indicesHelp}</p>
              <div className="-mx-5 overflow-x-auto px-5">
                <table className="tabular w-full min-w-[640px] text-sm">
                  <thead className="text-left text-xs text-ink-2">
                    <tr>
                      <th scope="col" className="pb-2 font-medium">{s.index}</th>
                      <th scope="col" className="pb-2 text-right font-medium">{s.value}</th>
                      <th scope="col" className="pb-2 text-right font-medium">{s.nonManipulators}</th>
                      <th scope="col" className="pb-2 text-right font-medium">{s.manipulators}</th>
                      <th scope="col" className="pb-2 pl-4 font-medium">{s.signals}</th>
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
                            {i.value === null ? t.common.notAvailable : i.value.toFixed(3)}
                          </span>
                          {i.flagged && <span className="block text-xs text-ink-2">{s.atMean}</span>}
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

      <ResultDock target={resultsRef} label={t.common.viewResults}>
        {result ? (
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <div className="flex items-center gap-2">
              <dt className="text-ink-2">M</dt>
              <dd className="tabular font-display text-xl font-semibold">{result.b.mScore.toFixed(2)}</dd>
              <dd>
                <StatusBadge tone={mTone}>{mLabel}</StatusBadge>
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-ink-2">Z″</dt>
              <dd className="tabular font-display text-xl font-semibold">{result.z.z === null ? "—" : result.z.z.toFixed(2)}</dd>
              <dd>
                <StatusBadge tone={zTone}>{zLabel}</StatusBadge>
              </dd>
            </div>
          </dl>
        ) : (
          <p className="flex items-center gap-2 text-sm">
            <StatusIcon tone="bad" size={14} /> {t.common.fixErrors}
          </p>
        )}
      </ResultDock>
    </div>
  );
}
