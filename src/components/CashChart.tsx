"use client";

import { useRef, useState } from "react";
import type { ProjectionPoint } from "@/lib/startup";
import { useDict } from "@/components/LangProvider";
import { fmtMoney } from "@/lib/format";

const W = 640;
const H = 240;
const M = { top: 16, right: 16, bottom: 30, left: 64 };

function niceStep(range: number, target = 5): number {
  const raw = range / target;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * pow;
}

export function CashChart({ points }: { points: ProjectionPoint[] }) {
  const t = useDict();
  const c = t.chart;
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const cashValues = points.map((p) => p.cash);
  let lo = Math.min(0, ...cashValues);
  let hi = Math.max(0, ...cashValues);
  if (hi === lo) hi = lo + 1;
  const step = niceStep(hi - lo);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(Math.round(t / step) * step);

  const iw = W - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const last = points.length - 1;
  const x = (m: number) => M.left + (m / last) * iw;
  const y = (v: number) => M.top + ih - ((v - lo) / (hi - lo)) * ih;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.month).toFixed(2)},${y(p.cash).toFixed(2)}`).join(" ");
  const monthTicks = points.filter((p) => p.month % 6 === 0).map((p) => p.month);
  const end = points[last];

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const m = Math.round(((px - M.left) / iw) * last);
    setHover(Math.max(0, Math.min(last, m)));
  }

  const hp = hover !== null ? points[hover] : null;

  return (
    <figure className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={c.cashLabel(last, fmtMoney(end.cash))}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={W - M.right} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--axis)" : "var(--grid)"} strokeWidth="1" />
            <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize="13" fill="var(--ink-2)" className="tabular">
              {fmtMoney(t, { compact: true })}
            </text>
          </g>
        ))}
        {monthTicks.map((m) => (
          <text key={m} x={x(m)} y={H - M.bottom + 18} textAnchor="middle" fontSize="13" fill="var(--ink-2)" className="tabular">
            {m === 0 ? c.now : `${c.monthShort}${m}`}
          </text>
        ))}
        {lo < 0 && <rect x={M.left} y={y(0)} width={iw} height={y(lo) - y(0)} fill="var(--critical)" opacity="0.06" />}
        <path d={line} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={x(end.month)} cy={y(end.cash)} r="4" fill="var(--series-1)" stroke="var(--surface)" strokeWidth="2" />
        {hp && (
          <g>
            <line x1={x(hp.month)} x2={x(hp.month)} y1={M.top} y2={M.top + ih} stroke="var(--axis)" strokeWidth="1" />
            <circle cx={x(hp.month)} cy={y(hp.cash)} r="5" fill="var(--series-1)" stroke="var(--surface)" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hp && hover !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-line bg-surface p-2.5 text-xs shadow-lg"
          style={{
            left: `${(x(hp.month) / W) * 100}%`,
            transform: hover > last / 2 ? "translateX(calc(-100% - 12px))" : "translateX(12px)",
          }}
        >
          <p className="mb-1 font-semibold">{hp.month === 0 ? t.startup.today : c.monthLong(hp.month)}</p>
          <p className="tabular flex justify-between gap-4">
            <span className="text-ink-2">{c.cash}</span>
            {fmtMoney(hp.cash)}
          </p>
          <p className="tabular flex justify-between gap-4">
            <span className="text-ink-2">{c.revenuePerMonth}</span>
            {fmtMoney(hp.revenue)}
          </p>
        </div>
      )}
    </figure>
  );
}
