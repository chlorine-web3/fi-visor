"use client";

import { useEffect } from "react";

/**
 * The hero's entrance plays once, by CSS, on first paint. Next keeps visited pages in the DOM
 * hidden, and a CSS animation restarts whenever its element is shown again, so once the entrance has
 * run this marks the section `data-entered`, which switches the animation off for good.
 * The wait covers the whole entrance: the headline's last word and the product window land by about 1.4s.
 */
export function EnterOnce({ target }: { target: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById(target)?.setAttribute("data-entered", ""), 1700);
    return () => window.clearTimeout(t);
  }, [target]);
  return null;
}

/**
 * Section headings (`data-reveal`) rise into view once, as the reader reaches them.
 * Only a heading still below the screen when the page mounts is armed (`data-armed`, hidden by CSS), so nothing
 * already in view blinks out, and without JavaScript every heading simply shows. `data-revealed` plays it.
 * A page Next keeps hidden has no layout, so its headings wait until it is shown and this runs again.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const groups = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")].filter((el) => el.getClientRects().length > 0);
    if (!groups.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-revealed", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const el of groups) {
      if (!el.hasAttribute("data-armed")) {
        if (el.getBoundingClientRect().top < window.innerHeight) continue;
        el.setAttribute("data-armed", "");
      }
      io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return null;
}
