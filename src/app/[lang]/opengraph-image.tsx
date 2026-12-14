import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

export const alt = "Fivisor — financial check for small businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Fonts ship with the repo (assets/fonts, IBM Plex, SIL Open Font License): next/og cannot use next/font.
const sans = await readFile(join(process.cwd(), "assets/fonts/ibm-plex-sans-latin-500-normal.woff"));
const mono = await readFile(join(process.cwd(), "assets/fonts/ibm-plex-mono-latin-500-normal.woff"));
const tailor = `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "src/assets/tailor-market.jpg"))).toString("base64")}`;

// The three disciplines of globals.css on the charcoal ground: the word in its light ink, the underline in its colour
const TONES = [
  { ink: "#b9cae2", line: "#8aa3c7" },
  { ink: "#e3c3a9", line: "#c99a77" },
  { ink: "#bfd0be", line: "#8fa68e" },
];

/** The headline as words, so Satori can wrap it: "[word]" becomes an underlined discipline word. */
function headlineParts(text: string) {
  let n = 0;
  return text
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .flatMap((part) => (part.startsWith("[") ? [{ chip: n++, text: part.slice(1, -1) }] : part.split(/\s+/).filter(Boolean).map((w) => ({ chip: -1, text: w }))));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(hasLocale(lang) ? lang : "en");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Plex", color: "#f1f1ef", background: "#1c1c1c" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders a plain img */}
        <img src={tailor} width={840} height={630} alt="" style={{ position: "absolute", top: 0, right: 0, width: 840, height: 630, objectFit: "cover", objectPosition: "50% 45%" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background: "linear-gradient(90deg, #1c1c1c 0%, #1c1c1c 36%, rgba(28,28,28,0.82) 58%, rgba(28,28,28,0.35) 100%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: 760, padding: "64px 0 64px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5, width: 44, height: 44, borderRadius: 9, background: "#f1f1ef", padding: "10px 9px" }}>
              <div style={{ width: 6, height: 12, borderRadius: 1, background: "#41566f" }} />
              <div style={{ width: 6, height: 18, borderRadius: 1, background: "#8a5a3c" }} />
              <div style={{ width: 6, height: 24, borderRadius: 1, background: "#4d6a4c" }} />
            </div>
            <div style={{ fontSize: 32, letterSpacing: -1 }}>fivisor</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", fontSize: 58, lineHeight: 1.18, letterSpacing: -1.6 }}>
            {headlineParts(t.home.headline).map((p, i, all) => {
              const glued = i + 1 < all.length && all[i + 1].chip < 0 && /^[,.;:]/.test(all[i + 1].text);
              return p.chip < 0 ? (
                <span key={i} style={{ marginRight: 15 }}>
                  {p.text}
                </span>
              ) : (
                <span
                  key={i}
                  style={{
                    display: "flex",
                    marginRight: glued ? 0 : 15,
                    color: TONES[p.chip % 3].ink,
                    borderBottom: `5px solid ${TONES[p.chip % 3].line}`,
                    lineHeight: 1.02,
                  }}
                >
                  {p.text}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "PlexMono", fontSize: 22, color: "#c4c5c0" }}>
            <span style={{ display: "flex", width: 10, height: 10, borderRadius: 2, background: "#86b48f" }} />
            <span style={{ color: "#f1f1ef" }}>30/30</span>
            <span>{t.home.badge}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Plex", data: sans, style: "normal", weight: 500 },
        { name: "PlexMono", data: mono, style: "normal", weight: 500 },
      ],
    },
  );
}
