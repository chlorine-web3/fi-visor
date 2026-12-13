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

// Fonts ship with the repo (assets/fonts, SIL Open Font License): next/og cannot use next/font.
const sans = await readFile(join(process.cwd(), "assets/fonts/plus-jakarta-sans-600.ttf"));
const serif = await readFile(join(process.cwd(), "assets/fonts/instrument-serif-italic.ttf"));
const sky = `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "src/assets/sky-hills.jpg"))).toString("base64")}`;

const TONES = [
  { bg: "#e5eeff", fg: "#1d4ed8", tile: "#2563eb" },
  { bg: "#ffecdc", fg: "#c2410c", tile: "#f97316" },
  { bg: "#ddf5e5", fg: "#15803d", tile: "#16a34a" },
];

/** The headline as words and chips, so Satori can wrap it: "[word]" becomes a coloured chip. */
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
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Jakarta", color: "#0d1b33" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders a plain img */}
        <img src={sky} width={1200} height={677} alt="" style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 677, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            background: "linear-gradient(180deg, rgba(247,249,252,0.9) 0%, rgba(247,249,252,0.84) 62%, rgba(247,249,252,0.35) 100%)",
          }}
        />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", width: "100%", padding: "56px 80px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5, width: 44, height: 44, borderRadius: 12, background: "#0d1b33", padding: "10px 9px" }}>
              <div style={{ width: 6, height: 12, borderRadius: 3, background: "#4b8bff" }} />
              <div style={{ width: 6, height: 18, borderRadius: 3, background: "#ff8a3d" }} />
              <div style={{ width: 6, height: 24, borderRadius: 3, background: "#2fc46b" }} />
            </div>
            <div style={{ fontSize: 34, letterSpacing: -1.5 }}>fivisor</div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", marginTop: 52, fontSize: 64, lineHeight: 1.15, letterSpacing: -2.6 }}>
            {headlineParts(t.home.headline).map((p, i, all) =>
              p.chip < 0 ? (
                <span key={i} style={{ marginRight: 16, marginLeft: i > 0 && all[i - 1].chip >= 0 && /^[,.;:]/.test(p.text) ? -26 : 0 }}>
                  {p.text}
                </span>
              ) : (
                <span
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginRight: 16,
                    padding: "2px 16px 6px 8px",
                    borderRadius: 16,
                    background: TONES[p.chip % 3].bg,
                    color: TONES[p.chip % 3].fg,
                    fontFamily: "Instrument",
                    fontStyle: "italic",
                    letterSpacing: 0,
                    fontSize: 70,
                  }}
                >
                  <span style={{ display: "flex", width: 44, height: 44, borderRadius: 12, background: TONES[p.chip % 3].tile }} />
                  {p.text}
                </span>
              ),
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 40, padding: "10px 22px 10px 12px", borderRadius: 999, background: "#ffffff", fontSize: 24, color: "#0d1b33", letterSpacing: -0.4 }}>
            <span style={{ display: "flex", padding: "4px 12px", borderRadius: 999, background: "#e3f6ea", color: "#11703a" }}>30/30</span>
            {t.home.badge}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: sans, style: "normal", weight: 600 },
        { name: "Instrument", data: serif, style: "italic", weight: 400 },
      ],
    },
  );
}
