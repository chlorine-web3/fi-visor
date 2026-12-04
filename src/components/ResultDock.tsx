"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";

/**
 * Bar pinned to the bottom of the screen that summarises results which are still
 * below the fold (on phones, results sit under the input form). It hides once the
 * results section scrolls into view, and stays hidden after the visitor scrolls past it.
 * Takes a ref, not an element id: Next keeps recently visited pages hidden in the DOM,
 * so an id lookup could find another page's results.
 */
export function ResultDock({
  target,
  label,
  children,
  className = "",
}: {
  target: RefObject<HTMLElement | null>;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      const vh = entry.rootBounds?.height ?? window.innerHeight;
      setShow(!entry.isIntersecting && entry.boundingClientRect.top > vh);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      setShow(false);
    };
  }, [target]);

  function jump() {
    const el = target.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    el.focus({ preventScroll: true });
  }

  return (
    <div
      inert={!show}
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-cream/95 shadow-[0_-4px_16px_rgba(26,33,96,0.12)] backdrop-blur-sm transition-transform duration-200 motion-reduce:transition-none ${
        show ? "translate-y-0" : "translate-y-full"
      } ${className}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="min-w-0">{children}</div>
        <button
          type="button"
          onClick={jump}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-ink px-4 font-display text-base font-semibold tracking-wide text-cream transition-colors hover:bg-accent"
        >
          {label} <span aria-hidden="true" className="ml-1">↓</span>
        </button>
      </div>
    </div>
  );
}
