"use client";

import { useId, useMemo, useRef } from "react";
import { CashChart } from "@/components/CashChart";
import { useDict, useLang } from "@/components/LangProvider";
import { ResultDock } from "@/components/ResultDock";
import { Button, Card, ErrorList, NumberField, ScoreMeter, StatusBadge, StatusIcon, fmtInput, toNumber, type Tone } from "@/components/ui";
import { fmtMoney, fmtMonths, fmtPct, fmtRatio } from "@/lib/format";
import { analyzeStartup, PROJECTION_MONTHS, SAMPLE_STARTUP, validateStartupInputs, type Metric, type StartupInputs, type Status } from "@/lib/startup";
import { useStickyState } from "@/lib/useStickyState";

type Form = Record<keyof StartupInputs, string>;

const FIELDS: { key: keyof StartupInputs; prefix?: "$"; suffix?: "%" | "%/mo"; hint?: boolean }[] = [
  { key: "cash", prefix: "$" },
  { key: "monthlyRevenue", prefix: "$" },
  { key: "monthlyExpenses", prefix: "$", hint: true },
  { key: "growthMoM", suffix: "%/mo" },
  { key: "grossMargin", suffix: "%" },
  { key: "churnMonthly", suffix: "%/mo" },
  { key: "newCustomers" },
  { key: "salesMarketing", prefix: "$" },
  { key: "arpa", prefix: "$", hint: true },
];

const toForm = (i: StartupInputs): Form =>
  Object.fromEntries(Object.entries(i).map(([k, v]) => [k, fmtInput(String(v))])) as Form;

const EMPTY: Form = Object.fromEntries(FIELDS.map((f) => [f.key, ""])) as Form;

export function statusTone(s: Status): Tone {
  return s === "good" ? "good" : s === "warn" ? "warn" : s === "bad" ? "bad" : "neutral";
}

function formatMetric(m: Metric, months: { unit: string; unlimited: string }): string {
  switch (m.display) {
    case "money":
      return fmtMoney(m.value);
    case "months":
      return fmtMonths(m.value, months);
    case "ratio":
      return fmtRatio(m.value, 1);
    case "pct":
      return fmtPct(m.value, 1);
  }
}

export function StartupAnalyzer() {
  const lang = useLang();
  const t = useDict();
  const s = t.startup;
  const [form, setForm] = useStickyState<Form>("startup-form", () => toForm(SAMPLE_STARTUP));
  const uid = useId(); // unique per instance: hidden pages stay in the DOM, so fixed ids would collide
  const resultsRef = useRef<HTMLDivElement>(null);

  const inputs = useMemo(
    () => Object.fromEntries(Object.entries(form).map(([k, v]) => [k, toNumber(v)])) as unknown as StartupInputs,
    [form],
  );
  const errors = useMemo(() => validateStartupInputs(inputs, lang), [inputs, lang]);
  const result = useMemo(() => (errors.length ? null : analyzeStartup(inputs, lang)), [errors, inputs, lang]);

  const scoreTone: Tone = !result || result.score === null ? "neutral" : result.score >= 75 ? "good" : result.score >= 50 ? "warn" : "bad";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <Card className="h-fit">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label={s.formLabel}>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
            <h2 className="text-2xl font-semibold">{s.formTitle}</h2>
            <div className="flex gap-2">
              <Button onClick={() => setForm(toForm(SAMPLE_STARTUP))}>{t.common.loadExample}</Button>
              <Button onClick={() => setForm(EMPTY)}>{t.common.clear}</Button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {FIELDS.map((f) => (
              <NumberField
                key={f.key}
                id={`${uid}-${f.key}`}
                label={s.fields[f.key]}
                prefix={f.prefix}
                suffix={f.suffix === "%/mo" ? s.perMonth : f.suffix}
                hint={f.hint ? s.hints[f.key as keyof typeof s.hints] : undefined}
                value={form[f.key]}
                onChange={(v) => setForm((st) => ({ ...st, [f.key]: v }))}
              />
            ))}
          </div>
          <p className="text-xs text-ink-2">{t.common.liveUpdate}</p>
        </form>
      </Card>

      <div ref={resultsRef} tabIndex={-1} className="min-w-0 scroll-mt-24 space-y-6 outline-none" aria-live="polite">
        {!result ? (
          <Card>
            <ErrorList errors={errors} title={t.common.fixErrors} />
          </Card>
        ) : (
          <>
            <Card>
              <p className="text-sm text-ink-2">{s.scoreTitle}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">
                  {result.score ?? "—"}
                  <span className="text-xl font-normal text-ink-2"> / 100</span>
                </p>
                <StatusBadge tone={scoreTone}>{result.scoreLabel}</StatusBadge>
              </div>
              <div className="mt-4">
                <ScoreMeter value={result.score ?? 0} tone={scoreTone} label={s.scoreTitle} />
              </div>
              <ul className="mt-5 space-y-2">
                {result.insights.map((ins) => (
                  <li key={ins.text} className="flex gap-2 text-sm">
                    <span className="mt-0.5">
                      <StatusIcon tone={statusTone(ins.status)} size={14} />
                    </span>
                    <span>{ins.text}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              {result.metrics.map((m) => (
                <Card key={m.key} className="!p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm text-ink-2">{m.label}</p>
                    {m.status !== "na" && <StatusBadge tone={statusTone(m.status)}>{s.status[m.status]}</StatusBadge>}
                  </div>
                  <p className="mt-1 font-display text-3xl font-semibold [font-variant-numeric:lining-nums]">{formatMetric(m, s.months)}</p>
                  <p className="mt-2 text-xs text-ink-2">{m.explain}</p>
                  <p className="mt-1 text-xs text-ink-2">
                    <span className="font-medium text-ink">{s.benchmark}</span> {m.benchmark}
                  </p>
                </Card>
              ))}
            </div>

            <Card>
              <h2 className="text-2xl font-semibold">{s.projectionTitle}</h2>
              <p className="mb-3 text-sm text-ink-2">
                {s.projectionText(PROJECTION_MONTHS, fmtPct(inputs.growthMoM), fmtMoney(inputs.monthlyExpenses))}{" "}
                {result.projectedZeroCashMonth !== null ? (
                  <strong className="text-critical-ink">{s.runsOut(result.projectedZeroCashMonth)}</strong>
                ) : (
                  <strong className="text-good-ink">{s.staysPositive(PROJECTION_MONTHS)}</strong>
                )}
              </p>
              <CashChart points={result.projection} />
              <details className="mt-3 text-sm">
                <summary className="flex min-h-11 cursor-pointer items-center text-ink-2 hover:text-ink">{s.showTable}</summary>
                <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-line">
                  <table className="tabular w-full text-right text-xs">
                    <thead className="sticky top-0 bg-surface-2 text-ink-2">
                      <tr>
                        <th scope="col" className="px-3 py-2 text-left font-medium">{s.month}</th>
                        <th scope="col" className="px-3 py-2 font-medium">{s.revenue}</th>
                        <th scope="col" className="px-3 py-2 font-medium">{s.cashBalance}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.projection.map((p) => (
                        <tr key={p.month} className="border-t border-line">
                          <td className="px-3 py-1.5 text-left">{p.month === 0 ? s.today : p.month}</td>
                          <td className="px-3 py-1.5">{fmtMoney(p.revenue)}</td>
                          <td className="px-3 py-1.5">{fmtMoney(p.cash)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </Card>
          </>
        )}
      </div>

      <ResultDock target={resultsRef} label={t.common.viewResults} className="lg:hidden">
        {result ? (
          <div className="flex items-center gap-3">
            <p className="font-display text-3xl font-semibold leading-none [font-variant-numeric:lining-nums]">
              {result.score ?? "—"}
              <span className="text-base font-normal text-ink-2">/100</span>
            </p>
            <StatusBadge tone={scoreTone}>{result.scoreLabel}</StatusBadge>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-sm">
            <StatusIcon tone="bad" size={14} /> {t.common.fixErrors}
          </p>
        )}
      </ResultDock>
    </div>
  );
}
