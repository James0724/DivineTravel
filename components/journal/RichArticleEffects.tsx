"use client";

import { useEffect } from "react";

/**
 * Light motion for articles with photo layouts (lib/blog/richLayout.ts):
 *  - photos fade in as they come on screen
 *  - each photo drifts a little inside its frame as you scroll (subtle parallax)
 *  - the sidebar's "In this guide" link for the section being read is highlighted
 *
 * The layout itself never moves. Only transforms and opacity change, written
 * through CSS variables in one requestAnimationFrame per scroll. Visitors who
 * ask for reduced motion get only the contents highlighting; without
 * JavaScript photos simply show.
 */
export default function RichArticleEffects({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root) return;

    // Contents highlighting works for everyone, including reduced-motion visitors
    const headings = Array.from(root.querySelectorAll<HTMLElement>("h2[id]"));
    const links = new Map(
      Array.from(document.querySelectorAll<HTMLAnchorElement>("a[data-toc]")).map((a) => [a.dataset.toc!, a]),
    );
    let current = "";
    const highlight = () => {
      const line = window.innerHeight * 0.3;
      let id = "";
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) id = h.id;
        else break;
      }
      if (id === current) return;
      links.get(current)?.removeAttribute("aria-current");
      if (id) links.get(id)?.setAttribute("aria-current", "true");
      current = id;
    };
    let tocFrame = 0;
    const onScroll = () => {
      if (!tocFrame) tocFrame = requestAnimationFrame(() => ((tocFrame = 0), highlight()));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    highlight();
    const stopToc = () => {
      window.removeEventListener("scroll", onScroll);
      if (tocFrame) cancelAnimationFrame(tocFrame);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stopToc;

    root.classList.add("fx");

    const figures = Array.from(root.querySelectorAll<HTMLElement>("figure:has(> .frame), .gallery"));
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            reveal.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
    figures.forEach((f) => reveal.observe(f));

    const frames = Array.from(root.querySelectorAll<HTMLElement>(".frame"));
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
    frames.forEach((el) => watch.observe(el));

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of visible) {
        const r = el.getBoundingClientRect();
        // -1 when the photo's centre is a screen below the middle, +1 a screen above
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
        el.style.setProperty("--py", `${(p * 18).toFixed(1)}px`);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      stopToc();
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
