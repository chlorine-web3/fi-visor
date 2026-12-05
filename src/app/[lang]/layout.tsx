import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, IBM_Plex_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { ColumnLogo } from "@/components/ColumnLogo";
import { LangProvider } from "@/components/LangProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import "../globals.css";

// The engraved serif, for large headlines only
const heading = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-heading",
  display: "swap",
});

// The interface face: text, labels, buttons and figures
const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

type Props = Readonly<{ children: ReactNode; params: Promise<{ lang: string }> }>;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDict(lang).meta;
  return {
    metadataBase: new URL("https://fi-visor.vercel.app"),
    title: { default: t.siteTitle, template: "%s · Fivisor" },
    description: t.siteDescription,
    openGraph: {
      type: "website",
      siteName: "Fivisor",
      title: t.siteTitle,
      description: t.siteDescription,
      locale: lang === "id" ? "id_ID" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#f6f2e9",
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} className={`${heading.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LangProvider lang={lang}>
          <a
            href={`#main-${lang}`}
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
          >
            {t.nav.skip}
          </a>
          <SiteHeader />
          <main id={`main-${lang}`} className="flex-1">
            {children}
          </main>
          <footer className="border-t border-line">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-sm text-ink-2 sm:flex-row sm:items-start sm:justify-between sm:px-8">
              <div className="flex items-center gap-2 text-accent">
                <ColumnLogo className="h-6 w-6" />
                <span className="font-serif text-xl font-medium tracking-[0.04em] text-ink">FIVISOR</span>
              </div>
              <div className="max-w-2xl space-y-2">
                <p>
                  <strong className="text-ink">{t.footer.privacyLabel}</strong> {t.footer.privacy}
                </p>
                <p>{t.footer.disclaimer}</p>
              </div>
            </div>
          </footer>
        </LangProvider>
      </body>
    </html>
  );
}
