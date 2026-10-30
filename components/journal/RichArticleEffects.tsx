"use client";

import { useEffect } from "react";

/**
 * Motion for magazine-layout articles (lib/blog/richLayout.ts):
 *  - section cards fade up as they enter the screen
 *  - photos drift slightly against the scroll (parallax) so they seem to float
 *
 * Only transforms and opacity change, written through CSS variables in one
 * requestAnimationFrame per scroll. Does nothing for visitors who ask for
 * reduced motion; without JavaScript every section is simply visible.
 */
export default function RichArticleEffects({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    root.classList.add("fx");

    const sections = Array.from(root.querySelectorAll<HTMLElement>(".rs, .rs-intro"));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            reveal.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    sections.forEach((s) => reveal.observe(s));

    // Image inside its frame (--py) and, for side photos and gallery tiles, the whole figure (--float)
    const frames = Array.from(root.querySelectorAll<HTMLElement>(".frame"));
    const floaters = Array.from(root.querySelectorAll<HTMLElement>(".rs-media > figure, .gallery > figure"));
    const visible = new Set<HTMLElement>();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target as HTMLElement);
          else visible.delete(e.target as HTMLElement);
        }
        schedule();
      },
      { rootMargin: "20% 0px" },
    );
    [...frames, ...floaters].forEach((el) => watch.observe(el));

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // Gentler movement on phones
      const strength = window.innerWidth < 900 ? 0.5 : 1;
      for (const el of visible) {
        const r = el.getBoundingClientRect();
        // -1 when the element's centre is a screen below the middle, +1 a screen above
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
        if (el.classList.contains("frame")) {
          el.style.setProperty("--py", `${(p * 36 * strength).toFixed(1)}px`);
        } else {
          const i = Array.prototype.indexOf.call(el.parentElement?.children ?? [], el);
          const dir = el.closest(".gallery") && i === 1 ? 1 : -1;
          el.style.setProperty("--float", `${(dir * p * 28 * strength).toFixed(1)}px`);
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      reveal.disconnect();
      watch.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove("fx");
    };
  }, [rootId]);

  return null;
}
