"use client";

import { useState } from "react";
import { useDict } from "@/components/LangProvider";
import type { BenfordDigit } from "@/lib/fraud";

const W = 640;
const H = 260;
const M = { top: 16, right: 12, bottom: 32, left: 44 };

/** Rounded-top bar path: 4px radius at the data end, square at the baseline. */
function barPath(x: number, y: number, w: number, h: number): string {
  const r = Math.min(4, w / 2, h);
  if (h <= 0) return "";
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

export function BenfordChart({ digits }: { digits: BenfordDigit[] }) {
  const c = useDict().chart;
  const [hover, setHover] = useState<number | null>(null);
  const maxP = Math.max(...digits.map((d) => Math.max(d.observed, d.expected)), 0.1);
  const yMax = Math.ceil(maxP * 10) / 10; // round up to next 10%
  const ticks = Array.from({ length: Math.round(yMax * 10) + 1 }, (_, i) => i / 10);
  const iw = W - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const band = iw / digits.length;
  const barW = Math.min(24, band * 0.5);
  const x = (i: number) => M.left + band * i + band / 2;
  const y = (p: number) => M.top + ih - (p / yMax) * ih;
  const expectedLine = digits.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.expected)}`).join(" ");
  const h = hover !== null ? digits[hover] : null;

  return (
    <figure className="space-y-2">
      <div className="flex flex-wrap gap-4 text-xs text-ink-2" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm" style={{ background: "var(--series-1)" }} /> {c.observed}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg width="18" height="10">
            <line x1="0" y1="5" x2="18" y2="5" stroke="var(--series-2)" strokeWidth="2" />
            <circle cx="9" cy="5" r="3.5" fill="var(--series-2)" stroke="var(--surface)" strokeWidth="1.5" />
          </svg>
          {c.expected}
        </span>
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label={c.benfordLabel}
          onMouseLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--axis)" : "var(--grid)"} strokeWidth="1" />
              <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="13" fill="var(--ink-2)" className="tabular">
                {Math.round(t * 100)}%
              </text>
            </g>
          ))}
          {digits.map((d, i) => (
            <g key={d.digit}>
              {hover === i && <rect x={M.left + band * i} y={M.top} width={band} height={ih} fill="var(--surface-2)" />}
              <path d={barPath(x(i) - barW / 2, y(d.observed), barW, y(0) - y(d.observed))} fill="var(--series-1)" />
              <text x={x(i)} y={H - M.bottom + 18} textAnchor="middle" fontSize="14" fill="var(--ink-2)">
                {d.digit}
              </text>
            </g>
          ))}
          <path d={expectedLine} fill="none" stroke="var(--series-2)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {digits.map((d, i) => (
            <circle key={d.digit} cx={x(i)} cy={y(d.expected)} r="4" fill="var(--series-2)" stroke="var(--surface)" strokeWidth="2" />
          ))}
          {/* hit targets wider than the marks */}
          {digits.map((d, i) => (
            <rect
              key={d.digit}
              x={M.left + band * i}
              y={M.top}
              width={band}
              height={ih}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseMove={() => setHover(i)}
            />
          ))}
          <text x={M.left + iw / 2} y={H - 2} textAnchor="middle" fontSize="13" fill="var(--ink-2)">
            {c.firstDigit}
          </text>
        </svg>
        {h && hover !== null && (
          <div
            className="pointer-events-none absolute z-10 min-w-40 rounded-lg border border-line bg-surface p-2.5 text-xs shadow-lg"
            style={{
              left: `${(x(hover) / W) * 100}%`,
              top: 0,
              transform: hover > 5 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
            }}
          >
            <p className="mb-1 font-semibold">
              {c.digit} {h.digit}
            </p>
            <p className="tabular flex justify-between gap-4">
              <span className="text-ink-2">{c.observed}</span>
              {(h.observed * 100).toFixed(1)}% ({h.count})
            </p>
            <p className="tabular flex justify-between gap-4">
              <span className="text-ink-2">{c.expectedShort}</span>
              {(h.expected * 100).toFixed(1)}%
            </p>
            <p className="tabular flex justify-between gap-4">
              <span className="text-ink-2">{c.zStat}</span>
              {h.z.toFixed(2)}
            </p>
          </div>
        )}
      </div>
    </figure>
  );
}
