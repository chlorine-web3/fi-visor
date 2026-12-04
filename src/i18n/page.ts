import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, LOCALES, type Locale } from "./config";
import { getDict, type Dict } from "./dictionaries";

export type LangParams = { params: Promise<{ lang: string }> };

/** Resolve the [lang] segment of a page, or 404 for an unknown language. */
export async function pageLocale({ params }: LangParams): Promise<{ lang: Locale; t: Dict }> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return { lang, t: getDict(lang) };
}

/** Title, description and hreflang alternates for a page at /{lang}{path}. */
export function pageMetadata(lang: Locale, path: string, title: string | undefined, description: string): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, `/${l}${path}`]), ["x-default", `/en${path}`]]),
    },
  };
}
