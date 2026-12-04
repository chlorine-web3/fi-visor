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
const heading = await readFile(join(process.cwd(), "assets/fonts/cormorant-garamond-600.woff"));
const body = await readFile(join(process.cwd(), "assets/fonts/crimson-pro-400.woff"));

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
          background: `radial-gradient(120% 90% at 100% 0%, #3d56c9 0%, rgba(74,96,198,0.75) 28%, rgba(120,128,170,0.35) 52%, transparent 72%), linear-gradient(180deg, #a9a593 0%, #cfc08f 30%, #f1d98c 58%, #fce79a 80%, #f7dc86 100%)`,
          color: ART.ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 700 }}>
          <div style={{ fontFamily: "Cormorant", fontSize: 132, letterSpacing: 4, lineHeight: 1 }}>FIVISOR</div>
          <div style={{ fontFamily: "Cormorant", fontSize: 46, marginTop: 18, lineHeight: 1.1 }}>{t.home.tagline}</div>
          <div style={{ fontFamily: "Crimson", fontSize: 28, marginTop: 26, lineHeight: 1.4, maxWidth: 600 }}>{t.home.lead}</div>
        </div>
        <div style={{ display: "flex", position: "absolute", right: 30, bottom: 0, width: 460, height: 503 }}>
          <TempleArt id="og" width={460} height={503} />
        </div>
        <div style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: ART.ink }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: heading, style: "normal", weight: 600 },
        { name: "Crimson", data: body, style: "normal", weight: 400 },
      ],
    },
  );
}
