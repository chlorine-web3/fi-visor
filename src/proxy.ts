import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALES, pickLocale } from "@/i18n/config";

/** Send any path without a language prefix to the visitor's language: /fraud → /id/fraud. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasPrefix = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasPrefix) return;

  const locale = pickLocale(request.headers.get("accept-language"), request.cookies.get(LOCALE_COOKIE)?.value);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, favicon, robots.txt…)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
