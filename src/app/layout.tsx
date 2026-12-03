import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Crimson_Pro } from "next/font/google";
import Link from "next/link";
import { ColumnLogo } from "@/components/ColumnLogo";
import { NavLinks } from "@/components/NavLinks";
import "./globals.css";

const heading = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const body = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fivisor — Startup financial health & fraud analyzer",
    template: "%s · Fivisor",
  },
  description:
    "Analyze startup financial health, screen transaction ledgers for fraud red flags, and test financial statements for earnings manipulation. All analysis runs in your browser.",
};

export const viewport: Viewport = {
  themeColor: "#e9deb1",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-30 border-b border-rule bg-cream">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3 sm:px-8">
            <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label="Fivisor home">
              <ColumnLogo className="h-9 w-9 sm:h-10 sm:w-10" />
              <span className="font-display text-2xl font-bold tracking-wide sm:text-[1.7rem]">FIVISOR</span>
            </Link>
            <NavLinks />
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-rule bg-cream">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-ink-2 sm:flex-row sm:items-start sm:justify-between sm:px-8">
            <div className="flex items-center gap-2 text-ink">
              <ColumnLogo className="h-7 w-7" />
              <span className="font-display text-xl font-bold tracking-wide">FIVISOR</span>
            </div>
            <div className="max-w-2xl space-y-1">
              <p>
                <strong className="text-ink">Privacy:</strong> every calculation runs in your browser. Files and figures you
                enter are never uploaded or stored.
              </p>
              <p>
                Fivisor provides screening indicators for review, not financial, legal or investment advice. A red flag is a
                reason to look closer, not proof of fraud.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
