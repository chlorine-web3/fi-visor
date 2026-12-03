"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TOOL_PATHS = ["/startup", "/fraud", "/statements"];

const LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#demo", label: "Demo" },
  { href: "/#references", label: "References" },
];

export function NavLinks() {
  const pathname = usePathname();
  const inTools = TOOL_PATHS.includes(pathname);
  return (
    <nav aria-label="Main">
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[1.05rem] font-semibold sm:gap-x-10 sm:text-xl">
        {LINKS.map((l) => {
          const active = l.label === "Demo" && inTools;
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`text-ink underline-offset-[6px] decoration-2 transition-colors hover:text-accent hover:underline ${
                  active ? "underline decoration-accent" : ""
                }`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
