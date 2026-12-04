import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Cormorant_Garamond, Crimson_Pro } from "next/font/google";
import { notFound } from "next/navigation";
import { ColumnLogo } from "@/components/ColumnLogo";
import { LangProvider } from "@/components/LangProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import "../globals.css";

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
  themeColor: "#e9deb1",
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
          <div className="meander h-3.5 bg-cream" aria-hidden="true" />
          <footer className="bg-cream">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-ink-2 sm:flex-row sm:items-start sm:justify-between sm:px-8">
              <div className="flex items-center gap-2 text-ink">
                <ColumnLogo className="h-7 w-7" />
                <span className="font-display text-xl font-bold tracking-wide">FIVISOR</span>
              </div>
              <div className="max-w-2xl space-y-1">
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
