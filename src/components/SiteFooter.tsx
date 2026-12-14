import Link from "next/link";
import { TOOL_SLUGS, Wordmark } from "@/components/brand";
import { RevealOnScroll } from "@/components/motion";
import { LangSwitch } from "@/components/SiteHeader";
import type { Dict } from "@/i18n/dictionaries";
import type { Lang } from "@/lib/lang";

/** The stand-in photographs the site uses, credited once here. */
const PHOTO_CREDITS = [
  {
    title: "Blue skies and green hills",
    by: "solarisgirl",
    licence: "CC BY-SA 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Blue_skies_and_green_hills_(23317241020).jpg",
  },
  {
    title: "Rice terraces, Bali",
    by: "Vyacheslav Argenberg",
    licence: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Rice_terraces,_Bali.jpg",
  },
];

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
    <footer id={`footer-${lang}`} className="relative overflow-hidden border-t border-line bg-surface">
      {/* The footer stays put as pages change, so its wordmark rises once a visit. It sits at the very end and can't
          scroll up far, so it plays as soon as it shows. */}
      <RevealOnScroll root={`footer-${lang}`} margin="0px" />
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-16 sm:px-8 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] md:gap-8">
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

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="space-y-2 border-t border-line py-6 text-sm text-muted">
        <p>{f.disclaimer}</p>
        <p>
          {f.photos}:{" "}
          {PHOTO_CREDITS.map((c, i) => (
            <span key={c.href}>
              {i > 0 && "; "}
              <a href={c.href} className="draw text-ink-2 hover:text-ink" rel="noreferrer">
                {c.title}
              </a>{" "}
              {lang === "id" ? "oleh" : "by"} {c.by}, {c.licence}
            </span>
          ))}
          , Wikimedia Commons.
        </p>
        </div>
      </div>

      {/* The big faint wordmark the page ends on; it rises out of the page's bottom edge, which clips it */}
      <p
        aria-hidden="true"
        data-reveal=""
        className="pointer-events-none -mb-[0.2em] select-none text-center text-[clamp(6rem,25vw,24rem)] font-extrabold leading-[0.8] tracking-[-0.07em] text-[#e3f4e9]"
      >
        <span className="r-edge block">fivisor</span>
      </p>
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
