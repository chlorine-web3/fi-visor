"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Arrow, Icon, TOOL_ICONS, TOOL_SLUGS, TOOL_TONES, Wordmark } from "@/components/brand";
import { useDict, useLang } from "@/components/LangProvider";
import { LOCALE_COOKIE, LOCALES, switchLocalePath, type Locale } from "@/i18n/config";

function rememberLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/** EN | ID segmented switch. Each option is a link to the same page in that language. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  return (
    <div role="group" aria-label={t.nav.language} className={`flex rounded-full bg-surface-2 p-1 ${className}`}>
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
            className={`inline-flex h-10 min-w-11 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors lg:h-8 lg:min-w-9 ${
              active ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}

/** A floating pill over the page: the logo, the page's sections, the language switch and the main action. */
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
    { href: `/${lang}/references`, label: t.nav.references, active: pathname === `/${lang}/references` },
  ];

  // Escape closes the menu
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
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-8 sm:pt-4">
      <div className="pointer-events-auto mx-auto flex h-16 max-w-[76rem] items-center justify-between gap-3 rounded-full border border-white/80 bg-white/85 pl-4 pr-2 shadow-[0_10px_30px_-14px_rgba(13,40,90,0.35)] backdrop-blur-md sm:pl-5">
        <Link href={`/${lang}`} onClick={close} className="flex min-h-11 items-center" aria-label={t.nav.home}>
          <Wordmark />
        </Link>

        <nav aria-label={t.nav.main} className="hidden lg:block">
          <ul className="flex items-center gap-x-1 text-[0.9375rem] font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={l.active ? "page" : undefined}
                  className={`inline-flex h-10 items-center rounded-full px-3.5 transition-colors hover:bg-surface-2 hover:text-ink ${
                    l.active ? "bg-surface-2 text-ink" : "text-ink-2"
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
          <Link href={`/${lang}/umkm`} className="btn btn-primary group hidden !min-h-11 !rounded-full !px-5 lg:inline-flex">
            {t.tools.umkm}
            <Arrow />
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-ink/85 lg:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {/* Two bars that turn into a cross as the menu opens (globals.css, the menu) */}
            <svg className="menu-icon" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M3 6h12" />
              <path d="M3 12h12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Menu below lg: the page's sections, then the four tools. It grows out of the button and folds back into it. */}
      <div
        id={menuId}
        hidden={!open}
        className="menu-pop pointer-events-auto mx-auto mt-2 max-h-[calc(100svh-6rem)] max-w-[76rem] overflow-y-auto rounded-[1.75rem] border border-white/80 bg-white/95 p-3 shadow-float backdrop-blur-md lg:hidden"
      >
        <nav aria-label={t.nav.main}>
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  aria-current={l.active ? "page" : undefined}
                  className="flex min-h-12 items-center rounded-2xl px-4 text-base font-medium text-ink hover:bg-surface-2"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 px-4 text-sm font-medium text-muted">{t.nav.tools}</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {TOOL_SLUGS.map((s) => {
              const href = `/${lang}/${s}`;
              const active = pathname === href;
              return (
                <li key={s}>
                  <Link
                    href={href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border px-3 text-base font-medium text-ink transition-colors ${
                      active ? "border-accent/30 bg-mgmt-soft" : "border-line bg-surface hover:bg-surface-2"
                    }`}
                  >
                    <span className="tile h-9 w-9" data-tone={TOOL_TONES[s]}>
                      <Icon name={TOOL_ICONS[s]} className="h-[1.1rem] w-[1.1rem]" />
                    </span>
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
