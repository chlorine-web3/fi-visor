import Link from "next/link";
import { TOOL_SLUGS, Wordmark } from "@/components/brand";
import { LangSwitch } from "@/components/SiteHeader";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";

export function SiteFooter({ lang, t }: { lang: Lang; t: Dict }) {
  const f = t.footer;
  const pages = [
    { href: `/${lang}#${t.anchors.about}`, label: t.nav.about },
    { href: `/${lang}#${t.anchors.how}`, label: t.nav.how },
    { href: `/${lang}#${t.anchors.indicators}`, label: t.nav.indicators },
    { href: `/${lang}/data`, label: t.nav.data },
    { href: `/${lang}#${t.anchors.references}`, label: t.nav.references },
  ];

  return (
    <footer id={`footer-${lang}`} className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] md:gap-8">
        <div className="max-w-sm">
          <Link href={`/${lang}`} aria-label={t.nav.home} className="inline-flex min-h-11 items-center">
            <Wordmark />
          </Link>
          <p className="mt-4 text-ink-2">{f.blurb}</p>
          <p className="mt-4 text-sm text-muted">
            <strong className="font-semibold text-ink">{f.privacyLabel}</strong> {f.privacy}
          </p>
        </div>

        <FooterList title={f.pages} items={pages} />
        <FooterList title={t.nav.tools} items={TOOL_SLUGS.map((s) => ({ href: `/${lang}/${s}`, label: t.tools[s] }))} />

        <div>
          <p className="text-sm font-semibold text-ink">{t.nav.language}</p>
          <LangSwitch className="mt-4 w-fit" />
        </div>
      </div>
    </footer>
  );
}

function FooterList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="text-sm font-semibold text-ink">{title}</p>
      <ul className="mt-3">
        {items.map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="inline-flex min-h-11 items-center text-ink-2 transition-colors hover:text-accent">
              <span className="draw">{x.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
