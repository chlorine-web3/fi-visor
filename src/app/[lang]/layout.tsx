import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/LangProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import "../globals.css";

// The interface and headline face: IBM Plex Sans, a grotesque with the plain build of a ledger
const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

// Its mono, for the big figures, step numbers and the quiet labels above headings
const figures = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-figures",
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
  themeColor: "#1c1c1c",
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <html lang={lang} className={`${body.variable} ${figures.variable} h-full antialiased`}>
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
