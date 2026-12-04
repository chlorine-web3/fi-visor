"use client";

import { Fragment, useEffect, useRef } from "react";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The hero's entrance plays once, by CSS, on first paint. Next keeps visited pages in the DOM
 * hidden, and a CSS animation restarts whenever its element is shown again, so once the entrance has
 * run this marks the section `data-entered`, which switches the animations off for good.
 */
export function EnterOnce({ target }: { target: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById(target)?.setAttribute("data-entered", ""), 1400);
    return () => window.clearTimeout(t);
  }, [target]);
  return null;
}

/**
 * A figure that counts up from zero once, on load. The final value is in the HTML, so it reads
 * right without script, under reduced motion and to screen readers (the rolling digits are hidden from them).
 */
export function CountUp({ value, duration = 1000, delay = 250 }: { value: number; duration?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let raf = 0;
    const start = performance.now() + delay;
    el.textContent = "0";
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      el.textContent = String(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = String(value);
    };
  }, [value, duration, delay]);
  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular inline-block min-w-[2ch] text-right">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

/* letters-assemble (tasteskill moment, ported): a short statement set very large; its letters start
   scattered, shifted and turned, and fly into the line one after another as the statement rises
   through the screen, whole before it reaches the middle. Scrubbed to the scrollbar, no pin; it takes
   the letters apart again on the way back up. Transform and opacity only. Phones (under 640px),
   reduced motion and no script: the statement stands as written. */

function seeded(n: number, spread: number) {
  let a = 0x9e3779b1;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: n }, (_, i) => ({
    x: (rnd() * 2 - 1) * 1.5 * spread,
    y: (0.5 + rnd() * 1.3) * (rnd() < 0.55 ? 1 : -1) * spread,
    r: (rnd() * 2 - 1) * 46 * spread,
    at: (i / Math.max(1, n - 1)) * 0.5,
  }));
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const easeQuint = (t: number) => 1 - Math.pow(1 - t, 5);

export function LettersAssemble({ id, text, className = "", spread = 1 }: { id?: string; text: string; className?: string; spread?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h = ref.current;
    if (!h || reducedMotion() || window.innerWidth < 640) return;
    const chars = Array.from(h.querySelectorAll<HTMLElement>("[data-ch]"));
    const seeds = seeded(chars.length, spread);
    const from = 1,
      to = 0.5;
    h.dataset.live = "";
    let raf = 0;
    const draw = () => {
      raf = 0;
      const vh = window.innerHeight;
      const top = h.getBoundingClientRect().top;
      const t = clamp((vh * from - top) / Math.max(1, vh * (from - to)));
      chars.forEach((c, i) => {
        const k = seeds[i];
        const e = easeQuint(clamp((t - k.at * 0.6) / 0.4));
        const u = 1 - e;
        c.style.transform = u < 0.002 ? "" : `translate(${(k.x * u).toFixed(3)}em, ${(k.y * u).toFixed(3)}em) rotate(${(k.r * u).toFixed(2)}deg)`;
        c.style.opacity = u < 0.002 ? "" : (0.08 + 0.92 * e).toFixed(3);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    let listening = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !listening) {
          window.addEventListener("scroll", onScroll, { passive: true });
          window.addEventListener("resize", onScroll, { passive: true });
          listening = true;
          draw();
        } else if (!entry.isIntersecting && listening) {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
          listening = false;
        }
      },
      { rootMargin: "30% 0px" },
    );
    io.observe(h);
    draw();
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      delete h.dataset.live;
      chars.forEach((c) => {
        c.style.transform = "";
        c.style.opacity = "";
      });
    };
  }, [spread, text]);

  const words = text.split(" ");
  return (
    <h2 ref={ref} id={id} className={`letters-assemble ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <Fragment key={wi}>
            {wi > 0 ? " " : null}
            <span className="la-word">
              {Array.from(w).map((ch, ci) => (
                <span key={ci} data-ch="" className="la-ch">
                  {ch}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </h2>
  );
}
