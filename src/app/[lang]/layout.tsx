import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/LangProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import "../globals.css";

// The interface and headline face: a geometric sans drawn in Jakarta
const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// The italic serif, for the coloured words in headlines and the big numbers
const accent = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-accent",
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
  themeColor: "#f7f9fc",
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} className={`${body.variable} ${accent.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LangProvider lang={lang}>
          <a
            href={`#main-${lang}`}
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:shadow-float"
          >
            {t.nav.skip}
          </a>
          <SiteHeader />
          <main id={`main-${lang}`} className="flex-1">
            {children}
          </main>
          <SiteFooter lang={lang} t={t} />
        </LangProvider>
      </body>
    </html>
  );
}
