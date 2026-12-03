import Link from "next/link";
import { Card } from "@/components/ui";

const MODULES = [
  {
    href: "/startup",
    title: "Startup health",
    text: "Runway, burn multiple, LTV:CAC, CAC payback and the Rule of 40, scored against venture benchmarks, plus a 36-month cash projection.",
    cta: "Analyze a startup",
  },
  {
    href: "/fraud",
    title: "Transaction fraud scan",
    text: "Upload a CSV ledger. Benford's Law, duplicate payments, reused invoice numbers, split payments under approval limits, outliers, round sums and weekend postings.",
    cta: "Scan a ledger",
  },
  {
    href: "/statements",
    title: "Statement forensics",
    text: "Beneish M-Score for earnings manipulation and Altman Z″-Score for distress, from two years of financial statements.",
    cta: "Test statements",
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-4 pt-4">
        <p className="text-sm font-medium text-accent">Financial due diligence, in your browser</p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          See a startup&apos;s financial health — and the red flags behind the numbers.
        </h1>
        <p className="max-w-2xl text-lg text-ink-2">
          Fi-Visor turns raw figures into clear signals for investors, founders and auditors. Nothing you enter leaves your device.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/startup" className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90">
            Start with a startup
          </Link>
          <Link href="/fraud" className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium hover:bg-surface-2">
            Scan transactions for fraud
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3" aria-label="Modules">
        {MODULES.map((m) => (
          <Card key={m.href} className="flex flex-col">
            <h2 className="text-lg font-semibold">{m.title}</h2>
            <p className="mt-2 flex-1 text-sm text-ink-2">{m.text}</p>
            <Link href={m.href} className="mt-4 text-sm font-medium text-accent hover:underline">
              {m.cta} →
            </Link>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div>
          <h2 className="font-semibold">Private by design</h2>
          <p className="mt-1 text-sm text-ink-2">Every calculation runs locally in your browser. No uploads, no accounts, no storage.</p>
        </div>
        <div>
          <h2 className="font-semibold">Established methods</h2>
          <p className="mt-1 text-sm text-ink-2">
            Benford&apos;s Law (Nigrini thresholds), the Beneish M-Score, the Altman Z″-Score and standard SaaS unit economics.
          </p>
        </div>
        <div>
          <h2 className="font-semibold">Explained, not just scored</h2>
          <p className="mt-1 text-sm text-ink-2">Every flag says why it was raised, so you know exactly where to look next.</p>
        </div>
      </section>
    </div>
  );
}
