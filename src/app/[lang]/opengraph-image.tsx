import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ART, TempleArt } from "@/components/illustrations";
import { hasLocale, LOCALES } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

export const alt = "Fivisor — Startup Finance & Fraud Analyzer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// Fonts ship with the repo (assets/fonts, SIL Open Font License): next/og cannot use next/font.
const heading = await readFile(join(process.cwd(), "assets/fonts/cormorant-garamond-500.woff"));
const body = await readFile(join(process.cwd(), "assets/fonts/ibm-plex-sans-400.woff"));

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = getDict(hasLocale(lang) ? lang : "en");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: ART.paper,
          color: ART.text,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 680 }}>
          <div style={{ fontFamily: "Cormorant", fontSize: 34, letterSpacing: 1.5, color: ART.ink }}>FIVISOR</div>
          <div style={{ fontFamily: "Cormorant", fontSize: 76, marginTop: 24, lineHeight: 1.04 }}>{t.home.headline}</div>
          <div style={{ fontFamily: "Plex", fontSize: 26, marginTop: 28, lineHeight: 1.45, color: "#4e5268" }}>{t.home.tagline}</div>
        </div>
        <div style={{ display: "flex", position: "absolute", right: 50, bottom: 40, width: 440, height: 481 }}>
          <TempleArt id="og" width={440} height={481} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: heading, style: "normal", weight: 500 },
        { name: "Plex", data: body, style: "normal", weight: 400 },
      ],
    },
  );
}
