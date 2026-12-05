# Fivisor

Fivisor is a web app for analyzing startup finances and screening for fraud. All analysis runs in the browser, so no figures or files are uploaded to a server.

The interface is available in English (`/en`) and Indonesian (`/id`). A visitor who opens a path without a language prefix is redirected to the language they last chose, or else to their browser's preferred language, with English as the fallback. Amounts are in US dollars and use US number formatting (`2,400,000.50`) in both languages.

## Modules

| Page | What it does |
| --- | --- |
| **Startup health** (`/en/startup`, `/id/startup`) | Calculates runway, net burn, burn multiple, LTV:CAC, CAC payback, Rule of 40, gross margin and churn. Each metric is scored against common venture benchmarks, combined into a 0–100 health score, and shown alongside a 36-month cash projection. |
| **Transaction scan** (`/en/fraud`, `/id/fraud`) | Takes an uploaded CSV ledger and runs Benford's Law (first digit, Nigrini MAD thresholds plus chi-square). It also checks for exact duplicate payments, reused invoice or reference numbers, amounts just under approval limits (split payments), outliers (robust z-score on log amounts and 10× the 99th percentile), round amounts and weekend postings. Flagged rows can be exported to CSV. |
| **Statement forensics** (`/en/statements`, `/id/statements`) | Computes the Beneish M-Score (8-variable model) for earnings manipulation, the Altman Z″-Score (private and non-manufacturing variant) for distress, and statement-level red flags. |

The results are screening indicators that tell you where to look. They are not proof of fraud and not financial advice.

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
  components/     UI primitives, header, SVG charts and illustrations (illustrations.tsx)
  app/[lang]/opengraph-image.tsx  Share image for each language, rendered at build time
assets/fonts/     Cormorant Garamond and IBM Plex Sans for the share image (SIL Open Font License, see the OFL files)
  lib/            Analysis engines (pure TypeScript, unit-tested)
    startup.ts      startup metrics and projection
    fraud.ts        CSV ingestion and fraud tests
    statements.ts   Beneish M-Score and Altman Z″
                    (each takes a `lang` argument for the wording of its findings; scores do not depend on it)
```

## Deployment

The app deploys to Vercel as a fully static Next.js app. No environment variables are required.
