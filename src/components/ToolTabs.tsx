"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon, TOOL_ICONS, TOOL_SLUGS, TOOL_TONES } from "@/components/brand";
import { useDict, useLang } from "@/components/LangProvider";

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
    <nav ref={navRef} aria-label={t.tools.navLabel} className="-mx-5 mb-10 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
      <ul className="flex w-max gap-1 rounded-full border border-white/80 bg-white/70 p-1.5 shadow-[0_8px_24px_-16px_rgba(13,40,90,0.4)] backdrop-blur">
        {TOOL_SLUGS.map((s) => {
          const href = `/${lang}/${s}`;
          const active = pathname === href;
          return (
            <li key={s} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                data-tone={TOOL_TONES[s]}
                className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full py-1 pl-1.5 pr-4 text-[0.9375rem] font-semibold transition-colors ${
                  active ? "bg-ink text-white" : "text-ink-2 hover:bg-white hover:text-ink"
                }`}
              >
                <span className="tile h-8 w-8 rounded-full">
                  <Icon name={TOOL_ICONS[s]} className="h-4 w-4" />
                </span>
                {t.tools[s]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
