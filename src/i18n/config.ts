import type { Lang } from "@/lib/lang";

export type Locale = Lang;

export const LOCALES: readonly Locale[] = ["en", "id"];
export const DEFAULT_LOCALE: Locale = "en";
/** Remembers the language a visitor picked, so "/" sends them back to it. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function hasLocale(v: string | undefined | null): v is Locale {
  return v === "en" || v === "id";
}

/**
 * Choose the language for a visitor with no language in the URL:
 * a saved choice wins, then the browser's Accept-Language order, then English.
 */
export function pickLocale(acceptLanguage: string | null, cookie: string | undefined): Locale {
  if (hasLocale(cookie)) return cookie;
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const ranked = acceptLanguage
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.trim().toLowerCase().split("-")[0], weight: Number.isFinite(weight) ? weight : 0, i };
    })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.i - b.i);
  for (const { lang } of ranked) {
    if (lang === "en") return "en";
    // "in" is the retired ISO 639 code for Indonesian, still sent by some older Android browsers
    if (lang === "id" || lang === "in") return "id";
  }
  return DEFAULT_LOCALE;
}

/** Swap (or add) the language prefix of an app path: ("/en/fraud", "id") → "/id/fraud". */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (hasLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}
