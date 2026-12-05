"use client";

import { useEffect } from "react";

/**
 * The hero's entrance plays once, by CSS, on first paint. Next keeps visited pages in the DOM
 * hidden, and a CSS animation restarts whenever its element is shown again, so once the entrance has
 * run this marks the section `data-entered`, which switches the animation off for good.
 */
export function EnterOnce({ target }: { target: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => document.getElementById(target)?.setAttribute("data-entered", ""), 900);
    return () => window.clearTimeout(t);
  }, [target]);
  return null;
}
