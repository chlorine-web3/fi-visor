"use client";

import { useMemo, useState } from "react";
import { CashChart } from "@/components/CashChart";
import { Button, Card, ErrorList, NumberField, ScoreMeter, StatusBadge, StatusIcon, fmtInput, toNumber, type Tone } from "@/components/ui";
import { fmtMoney, fmtMonths, fmtPct, fmtRatio } from "@/lib/format";
import { analyzeStartup, PROJECTION_MONTHS, SAMPLE_STARTUP, validateStartupInputs, type Metric, type StartupInputs, type Status } from "@/lib/startup";

type Form = Record<keyof StartupInputs, string>;

const FIELDS: { key: keyof StartupInputs; label: string; prefix?: string; suffix?: string; hint?: string }[] = [
  { key: "cash", label: "Cash on hand", prefix: "$" },
  { key: "monthlyRevenue", label: "Monthly revenue (MRR)", prefix: "$" },
  { key: "monthlyExpenses", label: "Monthly expenses", prefix: "$", hint: "All operating costs, including cost of revenue." },
  { key: "growthMoM", label: "Revenue growth", suffix: "% / mo" },
  { key: "grossMargin", label: "Gross margin", suffix: "%" },
  { key: "churnMonthly", label: "Customer churn", suffix: "% / mo" },
  { key: "newCustomers", label: "New customers / month" },
  { key: "salesMarketing", label: "Sales & marketing / month", prefix: "$" },
  { key: "arpa", label: "Revenue per customer / month", prefix: "$", hint: "Average revenue per account (ARPA)." },
];

const toForm = (i: StartupInputs): Form =>
  Object.fromEntries(Object.entries(i).map(([k, v]) => [k, fmtInput(String(v))])) as Form;

const EMPTY: Form = Object.fromEntries(FIELDS.map((f) => [f.key, ""])) as Form;

export function statusTone(s: Status): Tone {
  return s === "good" ? "good" : s === "warn" ? "warn" : s === "bad" ? "bad" : "neutral";
}
const STATUS_TEXT: Record<Status, string> = { good: "Healthy", warn: "Watch", bad: "Risk", na: "n/a" };

function formatMetric(m: Metric): string {
  switch (m.display) {
    case "money":
      return fmtMoney(m.value);
    case "months":
      return fmtMonths(m.value);
    case "ratio":
      return fmtRatio(m.value, 1);
    case "pct":
      return fmtPct(m.value, 1);
  }
}

export function StartupAnalyzer() {
  const [form, setForm] = useState<Form>(() => toForm(SAMPLE_STARTUP));

  const inputs = useMemo(
    () => Object.fromEntries(Object.entries(form).map(([k, v]) => [k, toNumber(v)])) as unknown as StartupInputs,
    [form],
  );
  const errors = useMemo(() => validateStartupInputs(inputs), [inputs]);
  const result = useMemo(() => (errors.length ? null : analyzeStartup(inputs)), [errors, inputs]);

  const scoreTone: Tone = !result || result.score === null ? "neutral" : result.score >= 75 ? "good" : result.score >= 50 ? "warn" : "bad";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <Card className="h-fit">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Startup metrics">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
            <h2 className="whitespace-nowrap text-2xl font-semibold">Company metrics</h2>
            <div className="flex gap-2">
              <Button onClick={() => setForm(toForm(SAMPLE_STARTUP))}>Example</Button>
              <Button onClick={() => setForm(EMPTY)}>Clear</Button>
            </div>
          </div>
          {FIELDS.map((f) => (
            <NumberField
              key={f.key}
              id={`f-${f.key}`}
              label={f.label}
              prefix={f.prefix}
              suffix={f.suffix}
              hint={f.hint}
              value={form[f.key]}
              onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))}
            />
          ))}
          <p className="text-xs text-ink-2">Results update as you type.</p>
        </form>
      </Card>

      <div className="min-w-0 space-y-6" aria-live="polite">
        {!result ? (
          <Card>
            <ErrorList errors={errors} />
          </Card>
        ) : (
          <>
            <Card>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-ink-2">Financial health score</p>
                  <p className="font-display text-6xl font-semibold leading-none [font-variant-numeric:lining-nums]">
                    {result.score ?? "—"}
                    <span className="text-xl font-normal text-ink-2"> / 100</span>
                  </p>
                </div>
                <StatusBadge tone={scoreTone}>{result.scoreLabel}</StatusBadge>
              </div>
              <div className="mt-4">
                <ScoreMeter value={result.score ?? 0} tone={scoreTone} label="Financial health score" />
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
                    {m.status !== "na" && <StatusBadge tone={statusTone(m.status)}>{STATUS_TEXT[m.status]}</StatusBadge>}
                  </div>
                  <p className="mt-1 font-display text-3xl font-semibold [font-variant-numeric:lining-nums]">{formatMetric(m)}</p>
                  <p className="mt-2 text-xs text-ink-2">{m.explain}</p>
                  <p className="mt-1 text-xs text-ink-2">
                    <span className="font-medium text-ink">Benchmark:</span> {m.benchmark}
                  </p>
                </Card>
              ))}
            </div>

            <Card>
              <h2 className="text-2xl font-semibold">Projected cash balance</h2>
              <p className="mb-3 text-sm text-ink-2">
                Next {PROJECTION_MONTHS} months, assuming revenue keeps growing {fmtPct(inputs.growthMoM)} per month and expenses stay flat
                at {fmtMoney(inputs.monthlyExpenses)}.{" "}
                {result.projectedZeroCashMonth !== null ? (
                  <strong className="text-critical-ink">Cash runs out in month {result.projectedZeroCashMonth}.</strong>
                ) : (
                  <strong className="text-good-ink">Cash stays positive through month {PROJECTION_MONTHS}.</strong>
                )}
              </p>
              <CashChart points={result.projection} />
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-ink-2 hover:text-ink">Show projection table</summary>
                <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-line">
                  <table className="tabular w-full text-right text-xs">
                    <thead className="sticky top-0 bg-surface-2 text-ink-2">
                      <tr>
                        <th scope="col" className="px-3 py-2 text-left font-medium">Month</th>
                        <th scope="col" className="px-3 py-2 font-medium">Revenue</th>
                        <th scope="col" className="px-3 py-2 font-medium">Cash balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.projection.map((p) => (
                        <tr key={p.month} className="border-t border-line">
                          <td className="px-3 py-1.5 text-left">{p.month === 0 ? "Today" : p.month}</td>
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
    </div>
  );
}
