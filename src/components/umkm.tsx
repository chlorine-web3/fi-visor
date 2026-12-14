import type { ReactNode } from "react";
import { StatusIcon, type Tone } from "@/components/ui";
import { ACCOUNTING_CASES, LEGAL_CASES, MANAGEMENT_CASES, type AccountingCase, type LegalCase, type ManagementCase } from "@/data/dataset";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";
import { fmtPct } from "@/lib/format";
import type { UmkmResult, Zone } from "@/lib/umkm";

/** Shared pieces of the SME check, used by the tool, the home page and the case-data page. */

export function zoneTone(z: Zone): Tone {
  return z === "sehat" ? "good" : z === "waspada" ? "warn" : z === "berisiko" ? "bad" : "neutral";
}

export function verificationTone(v: LegalCase["verification"]): Tone {
  return v === "R" ? "good" : v === "V" ? "warn" : "neutral";
}

/** A ratio held as a fraction, shown as a percentage. */
export function fmtShare(v: number | null): string {
  return v === null ? "—" : fmtPct(v * 100, 1);
}

/** Rp million, shown the way the dataset writes it. */
export function fmtJuta(v: number, suffix: string): string {
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Math.round(v * 100) / 100)} ${suffix}`;
}

/** The one-line verdict of each decision. */
export function verdicts(r: UmkmResult, u: Dict["umkm"]) {
  const d = u.decisions;
  const offZone = r.indicators.filter((i) => i.zone === "waspada" || i.zone === "berisiko").length;
  return {
    accounting: r.status === "sehat" ? d.accounting.verdict.sehat : r.status === "waspada" ? d.accounting.verdict.waspada(offZone) : d.accounting.verdict.berisiko(r.berisiko),
    legal: r.decisions.legal.length ? d.legal.some(r.decisions.legal.length) : d.legal.none,
    management: d.management.verdict[r.status],
  };
}

export function ZoneMark({ zone, t }: { zone: Zone; t: Dict["umkm"] }) {
  return (
    <span className="pill px-2.5 py-1 text-xs" data-tone={zoneTone(zone)}>
      <StatusIcon tone={zoneTone(zone)} size={8} />
      {t.zones[zone]}
    </span>
  );
}

const find = <T extends { code: string }>(list: T[], code: string) => list.find((c) => c.code === code);

/** One case as a disclosure row: code and topic on the line, the worked case inside. Case texts stay in Indonesian. */
function CaseRow({ code, topic, lang, aside, children }: { code: string; topic: string; lang: Lang; aside?: ReactNode; children: ReactNode }) {
  return (
    <details className="group border-t border-line first:border-t-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2.5 text-[0.9375rem] hover:text-accent [&::-webkit-details-marker]:hidden">
        <span className="tabular w-11 shrink-0 text-sm font-semibold text-[var(--tone-ink,var(--muted))]">{code}</span>
        <span lang={lang === "id" ? undefined : "id"} className="min-w-0 flex-1">
          {topic}
        </span>
        {aside}
        <svg className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-open:rotate-90" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M6 3l5 5-5 5" />
        </svg>
      </summary>
      <div lang={lang === "id" ? undefined : "id"} className="disclose space-y-3 pb-4 pl-[3.25rem] text-sm leading-relaxed text-ink-2">
        {children}
      </div>
    </details>
  );
}

function Field({ label, children, pre }: { label: string; children: string; pre?: boolean }) {
  if (!children) return null;
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className={pre ? "tabular mt-1 whitespace-pre-line rounded-md bg-surface-2 px-3 py-2 text-[0.8125rem] text-ink" : "mt-0.5 text-ink-2"}>{children}</p>
    </div>
  );
}

export function AccountingCaseRow({ c, lang, t, extra }: { c: AccountingCase; lang: Lang; t: Dict["umkm"]; extra?: { standard: string } }) {
  return (
    <CaseRow code={c.code} topic={c.topic} lang={lang}>
      <Field label={t.problem}>{c.problem}</Field>
      <Field label={t.journal} pre>
        {c.journal}
      </Field>
      <Field label={t.result}>{c.result}</Field>
      {extra && <Field label={extra.standard}>{c.standard}</Field>}
    </CaseRow>
  );
}

export function LegalCaseRow({ c, lang, t }: { c: LegalCase; lang: Lang; t: Dict["umkm"] }) {
  return (
    <CaseRow
      code={c.code}
      topic={c.topic}
      lang={lang}
      aside={
        <span className="hidden shrink-0 items-center gap-1.5 text-xs text-muted sm:inline-flex" title={t.verification[c.verification]}>
          <StatusIcon tone={verificationTone(c.verification)} size={8} />
          {c.verification}
        </span>
      }
    >
      <Field label={t.facts}>{c.facts}</Field>
      <Field label={t.basis}>{c.basis}</Field>
      <Field label={t.answer}>{c.answer}</Field>
      <p lang={lang} className="flex items-center gap-2 text-xs text-muted">
        <StatusIcon tone={verificationTone(c.verification)} size={8} />
        {c.verification} · {t.verification[c.verification]}
      </p>
    </CaseRow>
  );
}

export function ManagementCaseRow({ c, lang, t }: { c: ManagementCase; lang: Lang; t: Dict["umkm"] }) {
  return (
    <CaseRow code={c.code} topic={c.topic} lang={lang}>
      <Field label={t.facts}>{c.facts}</Field>
      <Field label={t.answer}>{c.answer}</Field>
    </CaseRow>
  );
}

export function CaseList({ kind, codes, lang, t }: { kind: "accounting" | "legal" | "management"; codes: string[]; lang: Lang; t: Dict["umkm"] }) {
  if (!codes.length) return null;
  return (
    <div className="border-t border-line">
      {codes.map((code) => {
        if (kind === "accounting") {
          const c = find(ACCOUNTING_CASES, code);
          return c ? <AccountingCaseRow key={code} c={c} lang={lang} t={t} /> : null;
        }
        if (kind === "legal") {
          const c = find(LEGAL_CASES, code);
          return c ? <LegalCaseRow key={code} c={c} lang={lang} t={t} /> : null;
        }
        const c = find(MANAGEMENT_CASES, code);
        return c ? <ManagementCaseRow key={code} c={c} lang={lang} t={t} /> : null;
      })}
    </div>
  );
}
