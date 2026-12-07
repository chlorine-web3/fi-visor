"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ColumnLogo } from "@/components/ColumnLogo";
import { useDict, useLang } from "@/components/LangProvider";
import { LOCALE_COOKIE, LOCALES, switchLocalePath, type Locale } from "@/i18n/config";

export const TOOL_SLUGS = ["umkm", "startup", "fraud", "statements"] as const;

function rememberLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/** EN | ID segmented switch. Each option is a link to the same page in that language. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  return (
    <div role="group" aria-label={t.nav.language} className={`flex rounded-lg border border-line bg-surface p-0.5 ${className}`}>
      {LOCALES.map((l) => {
        const active = l === lang;
        return (
          <Link
            key={l}
            href={switchLocalePath(pathname, l)}
            hrefLang={l}
            lang={l}
            aria-current={active ? "true" : undefined}
            aria-label={t.nav.languageNames[l]}
            onClick={() => rememberLocale(l)}
            scroll={false}
            className={`inline-flex h-10 min-w-10 items-center md:h-8 justify-center rounded-md px-2 text-[0.8125rem] font-medium transition-colors ${
              active ? "bg-surface-2 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}

export function SiteHeader() {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const inTools = TOOL_SLUGS.some((s) => pathname === `/${lang}/${s}`);

  const links = [
    { href: `/${lang}#${t.anchors.about}`, label: t.nav.about },
    { href: `/${lang}#${t.anchors.how}`, label: t.nav.how },
    { href: `/${lang}#${t.anchors.indicators}`, label: t.nav.indicators },
    { href: `/${lang}#${t.anchors.demo}`, label: t.nav.demo, active: inTools },
    { href: `/${lang}/data`, label: t.nav.data, active: pathname === `/${lang}/data` },
  ];

  // Escape closes the mobile menu
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link href={`/${lang}`} onClick={close} className="flex min-h-11 items-center gap-2 text-accent" aria-label={t.nav.home}>
          <ColumnLogo className="h-7 w-7" />
          <span className="font-serif text-[1.375rem] font-medium leading-none tracking-[0.04em] text-ink">FIVISOR</span>
        </Link>

        <nav aria-label={t.nav.main} className="hidden md:block">
          <ul className="flex items-center gap-x-6 text-[0.9375rem] lg:gap-x-8">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.active ? "page" : undefined}
                  className={`underline-offset-[6px] transition-colors hover:text-ink ${l.active ? "text-ink underline decoration-1" : "text-ink-2"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink transition-colors hover:bg-surface-2 md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {open ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M3 5h12M3 9h12M3 13h12" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu: page sections, then the three tools */}
      <div id={menuId} hidden={!open} className="border-t border-line bg-page md:hidden">
        <nav aria-label={t.nav.main} className="mx-auto max-w-7xl px-4 pb-4 pt-2 sm:px-8">
          <ul className="divide-y divide-line">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={l.active ? "page" : undefined}
                  className="flex min-h-12 items-center text-base text-ink hover:text-accent"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">{t.nav.tools}</p>
          <ul className="mt-2 grid gap-2">
            {TOOL_SLUGS.map((s) => {
              const href = `/${lang}/${s}`;
              const active = pathname === href;
              return (
                <li key={s}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-lg border px-4 text-base transition-colors ${
                      active ? "border-line bg-surface-2 font-medium text-ink" : "border-line bg-surface text-ink hover:bg-surface-2"
                    }`}
                  >
                    {t.tools[s]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
