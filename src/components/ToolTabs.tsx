"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useDict, useLang } from "@/components/LangProvider";
import { TOOL_SLUGS } from "@/components/SiteHeader";

export function ToolTabs() {
  const lang = useLang();
  const t = useDict();
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // On narrow screens the tabs scroll sideways: bring the current one into view.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label={t.tools.navLabel} className="relative -mx-4 mb-8 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:mb-10 sm:px-0">
      <ul className="-mb-px flex gap-x-6">
        {TOOL_SLUGS.map((s) => {
          const href = `/${lang}/${s}`;
          const active = pathname === href;
          return (
            <li key={s} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center whitespace-nowrap border-b px-0.5 text-[0.9375rem] transition-colors ${
                  active ? "border-ink font-medium text-ink" : "border-transparent text-ink-2 hover:text-ink"
                }`}
              >
                {t.tools[s]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
