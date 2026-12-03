"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const TOOLS = [
  { href: "/startup", label: "Startup Health" },
  { href: "/fraud", label: "Transaction Scan" },
  { href: "/statements", label: "Statement Forensics" },
];

export function ToolTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Demo tools" className="mb-8 border-b border-rule">
      <ul className="-mb-px flex flex-wrap gap-x-1">
        {TOOLS.map((t) => {
          const active = pathname === t.href;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`inline-block border-b-2 px-4 py-2.5 font-display text-lg font-semibold transition-colors ${
                  active ? "border-accent text-accent" : "border-transparent text-ink-2 hover:border-rule hover:text-ink"
                }`}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
