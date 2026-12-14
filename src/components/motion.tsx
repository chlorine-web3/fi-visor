"use client";

import { useEffect } from "react";

/**
 * The hero's entrance plays once, by CSS, on first paint. Next keeps visited pages in the DOM
 * hidden, and a CSS animation restarts whenever its element is shown again, so once the entrance has
 * run this marks the section `data-entered`, which switches the animation off for good.
 * The wait covers the whole entrance: the product window's status lands by about 1.65s.
 */
export function EnterOnce({ target }: { target: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById(target)?.setAttribute("data-entered", ""), 1700);
    return () => window.clearTimeout(t);
  }, [target]);
  return null;
}

/** Groups that come into view together go in reading order, the gaps shrinking: 0, 110, 189, 246, 287ms… never past ~390ms. */
const STEP = 110;
const SHRINK = 0.72;
const turn = (k: number) => Math.round((STEP * (1 - SHRINK ** k)) / (1 - SHRINK));
/**
 * A heading group's own lead follows its words at 200ms (globals.css, Arrivals), so whatever comes after a heading in
 * the same moment waits this much longer: heading, its lead, then the cards.
 */
const AFTER_HEAD_MS = 130;
/**
 * Faster than this (px per ms) the page is flying past, as in a section link's smooth scroll or a fling, not being read.
 * A wheel notch moves about 1px/ms; a section link's scroll moves several.
 */
const FLYING = 2.5;
/** Once it flies, the page counts as settled only after this long without scrolling. */
const SETTLE_MS = 90;
/** Arrivals never wait longer than this, so a long fling's slow tail doesn't leave gaps on screen. */
const MAX_WAIT_MS = 600;

/**
 * Groups marked `data-reveal` (a heading with its lead, a card, a figure) arrive once, as the reader reaches them.
 * Only a group still below the screen when the page mounts is armed (`data-armed`, hidden by CSS), so nothing
 * already in view blinks out, and without JavaScript every group simply shows. `data-revealed` plays it.
 * Groups that arrive in the same moment (a row of cards, a jump to an anchor) take turns in reading order: each gets
 * `--b`, which the CSS adds to every part's own delay `--d`. A heading group is marked `data-reveal="head"`.
 * While the page flies past, arrivals wait until it stops; then those whose top is on screen play as one moment and
 * those it flew past just show. Otherwise a section link's heading would queue behind the cards it scrolled by, out
 * of sight, and its own cards would start before it.
 * A page Next keeps hidden has no layout, so its groups wait until it is shown and this runs again.
 * `root` keeps an instance to the groups inside one element. `margin` is the observer's root margin: by default a
 * group plays once it is a little way up the screen; the footer, which cannot scroll that far, passes "0px".
 */
export function RevealOnScroll({ root, margin = "0px 0px -12% 0px" }: { root?: string; margin?: string }) {
  useEffect(() => {
    const scope = root ? document.getElementById(root) : document;
    if (!scope || typeof IntersectionObserver === "undefined") return;
    const groups = [...scope.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")].filter((el) => el.getClientRects().length > 0);
    if (!groups.length) return;

    const reveal = (el: HTMLElement, b: number) => {
      el.style.setProperty("--b", `${b}ms`);
      el.setAttribute("data-revealed", "");
    };

    // Whether the page is flying: set by a fast step, kept until it has stopped scrolling for SETTLE_MS
    let lastY = window.scrollY;
    let lastT = performance.now();
    let flying = false;
    let flyingUntil = 0;
    const onScroll = () => {
      const t = performance.now();
      if (t > flyingUntil) flying = false;
      if (Math.abs(window.scrollY - lastY) / Math.max(1, t - lastT) > FLYING) flying = true;
      if (flying) flyingUntil = t + SETTLE_MS;
      lastY = window.scrollY;
      lastT = t;
    };

    // Arrivals wait here while the page flies, then go as one moment
    const waiting = new Set<HTMLElement>();
    let since = 0;
    let timer = 0;
    const play = () => {
      timer = 0;
      const now = performance.now();
      const wait = Math.min(flyingUntil - now, since + MAX_WAIT_MS - now);
      if (wait > 0) {
        timer = window.setTimeout(play, wait);
        return;
      }
      const seen = [...waiting].map((el) => ({ el, r: el.getBoundingClientRect() }));
      waiting.clear();
      let after = 0;
      seen
        .filter(({ r }) => r.top >= 0 && r.top < window.innerHeight)
        .sort((a, b) => Math.round(a.r.top) - Math.round(b.r.top) || Math.round(a.r.left) - Math.round(b.r.left))
        .forEach(({ el }, k) => {
          reveal(el, turn(k) + after);
          if (el.dataset.reveal === "head") after += AFTER_HEAD_MS;
        });
      for (const { el } of seen) if (!el.hasAttribute("data-revealed")) reveal(el, 0);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          if (!waiting.size) since = performance.now();
          waiting.add(e.target as HTMLElement);
        }
        if (waiting.size && !timer) timer = window.setTimeout(play, 0);
      },
      { rootMargin: margin },
    );
    for (const el of groups) {
      if (!el.hasAttribute("data-armed")) {
        if (el.getBoundingClientRect().top < window.innerHeight) continue;
        el.setAttribute("data-armed", "");
      }
      io.observe(el);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
      // A page hidden mid-wait shows what had arrived, so nothing stays hidden when it comes back
      for (const el of waiting) reveal(el, 0);
    };
  }, [root, margin]);
  return null;
}
