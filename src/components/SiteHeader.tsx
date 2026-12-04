"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ColumnLogo } from "@/components/ColumnLogo";
import { useDict, useLang } from "@/components/LangProvider";
import { LOCALE_COOKIE, LOCALES, switchLocalePath, type Locale } from "@/i18n/config";

export const TOOL_SLUGS = ["startup", "fraud", "statements"] as const;

function rememberLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/** EN | ID segmented switch. Each option is a link to the same page in that language. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  return (
    <div role="group" aria-label={t.nav.language} className={`flex rounded-md border border-ink/30 bg-surface p-0.5 ${className}`}>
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
            className={`inline-flex min-h-10 min-w-11 items-center justify-center rounded px-2 font-display text-[0.95rem] font-bold tracking-wider transition-colors ${
              active ? "bg-ink text-cream" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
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
    { href: `/${lang}#${t.anchors.demo}`, label: t.nav.demo, active: inTools },
    { href: `/${lang}#${t.anchors.references}`, label: t.nav.references },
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
    <header className="sticky top-0 z-30 border-b border-rule bg-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-8 sm:py-3">
        <Link href={`/${lang}`} onClick={close} className="flex min-h-11 items-center gap-2.5 text-ink" aria-label={t.nav.home}>
          <ColumnLogo className="h-9 w-9 sm:h-10 sm:w-10" />
          <span className="font-display text-2xl font-bold tracking-wide sm:text-[1.7rem]">FIVISOR</span>
        </Link>

        <nav aria-label={t.nav.main} className="hidden md:block">
          <ul className="flex items-center gap-x-6 text-lg font-semibold lg:gap-x-9 lg:text-xl">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.active ? "page" : undefined}
                  className={`text-ink decoration-2 underline-offset-[6px] transition-colors hover:text-accent hover:underline ${
                    l.active ? "underline decoration-accent" : ""
                  }`}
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-ink/30 bg-surface text-ink transition-colors hover:bg-surface-2 md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? (
                <path d="M5 5l12 12M17 5L5 17" />
              ) : (
                <path d="M3 6h16M3 11h16M3 16h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu: page sections, then the three tools */}
      <div id={menuId} hidden={!open} className="border-t border-rule bg-cream md:hidden">
        <nav aria-label={t.nav.main} className="mx-auto max-w-7xl px-4 pb-4 pt-2 sm:px-8">
          <ul className="divide-y divide-rule/40">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={l.active ? "page" : undefined}
                  className="flex min-h-12 items-center font-display text-xl font-semibold text-ink hover:text-accent"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-display text-sm font-semibold uppercase tracking-[0.2em] text-accent">{t.nav.tools}</p>
          <ul className="mt-1 grid gap-2">
            {TOOL_SLUGS.map((s) => {
              const href = `/${lang}/${s}`;
              const active = pathname === href;
              return (
                <li key={s}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-md border px-4 font-display text-lg font-semibold transition-colors ${
                      active ? "border-accent bg-surface text-accent" : "border-ink/20 bg-surface/60 text-ink hover:bg-surface"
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
