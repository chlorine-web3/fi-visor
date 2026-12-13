# Fivisor

Fivisor checks the finances of a small business (UMKM) in three steps, accounting, law and management, and gives a decision for each. It also has three startup and fraud tools. All analysis runs in the browser, so no figures or files are uploaded to a server.

The interface is available in English (`/en`) and Indonesian (`/id`). A visitor who opens a path without a language prefix is redirected to the language they last chose, or else to their browser's preferred language, with English as the fallback. The SME check works in millions of rupiah; the startup tools use US dollars. Numbers use US formatting (`2,400,000.50`) in both languages.

## Modules

| Page | What it does |
| --- | --- |
| **SME check** (`/en/umkm`, `/id/umkm`) | Takes revenue, costs, cash, receivables and debt. Rates net margin, receivables to revenue, cash to profit and debt to revenue as Sehat, Waspada or Berisiko, sets the overall status, raises red flags RF01–RF12 (RF08–RF12 from yes/no questions), then gives an accounting, a legal and a management decision, each linked to cases from the group's dataset. |
| **Case data** (`/en/data`, `/id/data`) | The group's 30 test cases with Fivisor's recomputed status, the red-flag catalogue, accounting cases K1–K40, legal cases H1–H40 with their verification labels, management cases M1–M20, AI-answer checklists and known limits. |
| **Startup health** (`/en/startup`, `/id/startup`) | Calculates runway, net burn, burn multiple, LTV:CAC, CAC payback, Rule of 40, gross margin and churn. Each metric is scored against common venture benchmarks, combined into a 0–100 health score, and shown alongside a 36-month cash projection. |
| **Transaction scan** (`/en/fraud`, `/id/fraud`) | Takes an uploaded CSV ledger and runs Benford's Law (first digit, Nigrini MAD thresholds plus chi-square). It also checks for exact duplicate payments, reused invoice or reference numbers, amounts just under approval limits (split payments), outliers (robust z-score on log amounts and 10× the 99th percentile), round amounts and weekend postings. Flagged rows can be exported to CSV. |
| **Statement forensics** (`/en/statements`, `/id/statements`) | Computes the Beneish M-Score (8-variable model) for earnings manipulation, the Altman Z″-Score (private and non-manufacturing variant) for distress, and statement-level red flags. |

The results are screening indicators that tell you where to look. A red flag is an early sign, not proof of fraud or of a crime, and not financial, legal or tax advice.

## Development

Requires Node.js 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (Vitest)
npm run lint
npm run typecheck
npm run build      # production build
```

## Project layout

```
src/
  app/[lang]/     Next.js App Router pages, one copy per language: home and the tools in (tools)/
  proxy.ts        Redirects paths without a language prefix (/fraud → /id/fraud)
  i18n/           Supported languages, language detection and the interface text (dictionaries.ts)
  components/     UI primitives, header, footer, SVG charts; brand.tsx holds the icons, the coloured headline chips and the logo
  assets/         Stand-in photographs (Wikimedia Commons, credited in the footer)
  app/[lang]/opengraph-image.tsx  Share image for each language, rendered at build time
assets/fonts/     Plus Jakarta Sans and Instrument Serif for the share image (SIL Open Font License, see the OFL files)
  data/dataset.ts The group's dataset, generated from data/Fivisor Dataset.xlsx (regenerate, do not edit by hand)
  lib/            Analysis engines (pure TypeScript, unit-tested)
    umkm.ts         SME indicators, status rule, red flags and decisions; mirrors the formulas of the Uji_W sheet
    startup.ts      startup metrics and projection
    fraud.ts        CSV ingestion and fraud tests
    statements.ts   Beneish M-Score and Altman Z″
                    (each takes a `lang` argument for the wording of its findings; scores do not depend on it)
```

## Deployment

The app deploys to Vercel as a fully static Next.js app. No environment variables are required.
