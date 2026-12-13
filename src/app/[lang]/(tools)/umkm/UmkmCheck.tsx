"use client";

import { useId, useMemo, useRef, type ReactNode } from "react";
import { DISCIPLINES, Icon } from "@/components/brand";
import { useDict, useLang } from "@/components/LangProvider";
import { ResultDock } from "@/components/ResultDock";
import { Button, Card, ErrorList, NumberField, StatusIcon, fmtInput, toNumber } from "@/components/ui";
import { CaseList, ZoneMark, fmtJuta, fmtShare, verdicts, zoneTone } from "@/components/umkm";
import { TEST_CASES } from "@/data/dataset";
import { analyzeUmkm, MANUAL_FLAGS, validateUmkm, type ManualFlag, type UmkmInput, type UmkmResult } from "@/lib/umkm";
import { useStickyState } from "@/lib/useStickyState";

type Field = keyof UmkmInput;
const FIELDS: Field[] = ["pendapatan", "biaya", "kas", "piutang", "utang"];
type Form = Record<Field, string> & { example: string; manual: ManualFlag[] };

export const DEFAULT_EXAMPLE = "W08";

function fromCase(code: string): Form {
  const w = TEST_CASES.find((c) => c.code === code) ?? TEST_CASES[0];
  return {
    pendapatan: fmtInput(String(w.pendapatan)),
    biaya: fmtInput(String(w.biaya)),
    kas: fmtInput(String(w.kas)),
    piutang: fmtInput(String(w.piutang)),
    utang: fmtInput(String(w.utang)),
    example: w.code,
    manual: [],
  };
}

const EMPTY: Form = { pendapatan: "", biaya: "", kas: "", piutang: "", utang: "", example: "", manual: [] };

export function UmkmCheck() {
  const t = useDict();
  const u = t.umkm;
  const [form, setForm] = useStickyState<Form>("umkm-form", () => fromCase(DEFAULT_EXAMPLE));
  const uid = useId();
  const resultsRef = useRef<HTMLDivElement>(null);

  const input = useMemo(() => Object.fromEntries(FIELDS.map((k) => [k, toNumber(form[k])])) as unknown as UmkmInput, [form]);
  const errors = useMemo(() => validateUmkm(input, u.fields, u.errors), [input, u]);
  const result = useMemo(() => (errors.length ? null : analyzeUmkm(input, form.manual)), [errors, input, form.manual]);

  const setField = (k: Field, v: string) => setForm((s) => ({ ...s, [k]: v, example: "" }));
  const toggle = (f: ManualFlag, on: boolean) => setForm((s) => ({ ...s, manual: on ? [...s.manual, f] : s.manual.filter((x) => x !== f) }));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <Card className="h-fit">
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()} aria-label={u.formLabel}>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">{u.formTitle}</h2>
            <Button onClick={() => setForm(EMPTY)}>{t.common.clear}</Button>
          </div>

          <div className="space-y-1">
            <label htmlFor={`${uid}-example`} className="block text-sm font-medium text-ink-2">
              {u.example}
            </label>
            <select
              id={`${uid}-example`}
              value={form.example}
              onChange={(e) => e.target.value && setForm(fromCase(e.target.value))}
              className="min-h-11 w-full rounded-xl border border-line bg-mgmt-soft/60 px-3 text-[0.9375rem] font-semibold text-ink outline-none focus:border-accent"
            >
              <option value="">{u.custom}</option>
              {TEST_CASES.map((w) => (
                <option key={w.code} value={w.code}>
                  {w.code} · {u.zones[w.label.toLowerCase() as "sehat"]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-muted">{u.unit}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {FIELDS.map((k) => (
                <NumberField
                  key={k}
                  id={`${uid}-${k}`}
                  label={u.fields[k]}
                  prefix="Rp"
                  suffix={u.suffix}
                  hint={k in u.hints ? u.hints[k as keyof typeof u.hints] : undefined}
                  value={form[k]}
                  onChange={(v) => setField(k, v)}
                />
              ))}
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
              <span className="text-sm text-ink-2">
                {u.laba}
                <span className="block text-xs text-muted">{u.labaHint}</span>
              </span>
              <output htmlFor={`${uid}-pendapatan ${uid}-biaya`} className="tabular text-xl font-semibold">
                {result ? fmtJuta(result.laba, u.suffix) : "—"}
              </output>
            </div>
          </div>

          <fieldset className="border-t border-line pt-4">
            <legend className="float-left mb-2 w-full pt-0 text-sm font-semibold">{u.questionsTitle}</legend>
            <div className="clear-both space-y-1">
              {MANUAL_FLAGS.map((f) => (
                <label key={f} className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5 text-sm text-ink-2 hover:text-ink">
                  <input
                    type="checkbox"
                    checked={form.manual.includes(f)}
                    onChange={(e) => toggle(f, e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span>{u.questions[f]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-xs text-ink-2">{t.common.liveUpdate}</p>
        </form>
      </Card>

      <div ref={resultsRef} tabIndex={-1} className="min-w-0 scroll-mt-24 space-y-6 outline-none" aria-live="polite">
        {!result ? (
          <Card>
            <ErrorList errors={errors} title={t.common.fixErrors} />
          </Card>
        ) : (
          <Results r={result} />
        )}
      </div>

      <ResultDock target={resultsRef} label={t.common.viewResults} className="lg:hidden">
        {result ? (
          <p className="flex items-center gap-2.5">
            <StatusIcon tone={zoneTone(result.status)} size={12} />
            <span className="text-lg font-medium">{u.zones[result.status]}</span>
            <span className="text-sm text-ink-2">{u.statusNote(result.berisiko, result.waspada)}</span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm">
            <StatusIcon tone="bad" size={14} /> {t.common.fixErrors}
          </p>
        )}
      </ResultDock>
    </div>
  );
}

function Results({ r }: { r: UmkmResult }) {
  const lang = useLang();
  const t = useDict();
  const u = t.umkm;
  const d = u.decisions;
  const v = verdicts(r, u);

  return (
    <>
      <Card className="bg-[linear-gradient(160deg,var(--tone-soft),#fff_55%)]" tone={zoneTone(r.status)}>
        <p className="text-sm font-medium text-ink-2">{u.statusTitle}</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <p className="font-serif text-6xl italic leading-none text-[var(--tone-ink)]">{u.zones[r.status]}</p>
          <p className="flex items-center gap-2 text-sm text-ink-2">
            <StatusIcon tone={zoneTone(r.status)} />
            {u.statusNote(r.berisiko, r.waspada)}
          </p>
        </div>

        <dl className="mt-6 border-t border-line">
          {r.indicators.map((i) => {
            const ind = u.indicators[i.key];
            return (
              <div key={i.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-line py-3 sm:grid-cols-[minmax(0,1fr)_6rem_8rem]">
                <dt>
                  <span className="block text-[0.9375rem] font-medium">{ind.name}</span>
                  <span className="block text-xs text-muted">{i.zone === "na" ? u.kasNa : `${ind.formula} · ${u.zones[i.zone]}: ${ind[i.zone]}`}</span>
                </dt>
                <dd className="tabular text-right text-xl font-semibold tracking-[-0.02em]">{fmtShare(i.value)}</dd>
                <dd className="col-span-2 sm:col-span-1 sm:justify-self-end">
                  <ZoneMark zone={i.zone} t={u} />
                </dd>
              </div>
            );
          })}
        </dl>

        <h3 className="mt-6 text-[0.9375rem] font-semibold">{u.flagsTitle}</h3>
        {r.flags.length === 0 ? (
          <p className="mt-2 flex items-center gap-2 text-sm text-ink-2">
            <StatusIcon tone="good" /> {u.noFlags}
          </p>
        ) : (
          <ul className="mt-2 space-y-2.5">
            {r.flags.map((f) => (
              <li key={f} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2 text-sm">
                <span className="tabular h-fit w-fit rounded-md bg-critical-soft px-1.5 py-0.5 text-xs font-semibold text-critical-ink">{f}</span>
                <span>
                  <span className="font-medium text-ink">{u.flags[f].name}.</span> <span className="text-ink-2">{u.flags[f].note}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-muted">{u.disclaimer}</p>
      </Card>

      <Decision n={1} title={d.accounting.title} verdict={v.accounting} casesTitle={d.accounting.cases}>
        <CaseList kind="accounting" codes={r.decisions.accounting} lang={lang} t={u} />
      </Decision>

      <Decision
        n={2}
        title={d.legal.title}
        verdict={v.legal}
        casesTitle={r.decisions.legal.length ? d.legal.cases : undefined}
      >
        <CaseList kind="legal" codes={r.decisions.legal} lang={lang} t={u} />
      </Decision>

      <Decision n={3} title={d.management.title} verdict={v.management} casesTitle={d.management.cases} note={d.management.draft}>
        <CaseList kind="management" codes={r.decisions.management} lang={lang} t={u} />
      </Decision>

      {u.caseLang && <p className="text-xs text-muted">{u.caseLang}</p>}
    </>
  );
}

function Decision({ n, title, verdict, casesTitle, note, children }: { n: number; title: string; verdict: string; casesTitle?: string; note?: string; children: ReactNode }) {
  const t = useDict();
  const disc = DISCIPLINES[n - 1];
  return (
    <Card tone={disc.tone}>
      <div className="flex items-start gap-4">
        <span className="tile h-12 w-12 rounded-2xl">
          <Icon name={disc.icon} className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--tone-ink)]">{t.umkm.step(n)}</p>
          <h2 className="mt-0.5 text-xl font-semibold tracking-[-0.02em]">{title}</h2>
        </div>
        <span className="tabular hidden font-serif text-5xl italic leading-[0.8] text-[var(--tone)] sm:block" aria-hidden="true">
          {String(n).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-4 max-w-2xl text-ink-2">{verdict}</p>
      {casesTitle && <h3 className="mb-1 mt-5 text-sm font-semibold text-[var(--tone-ink)]">{casesTitle}</h3>}
      {children}
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </Card>
  );
}
