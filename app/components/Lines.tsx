"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MOTION_OK } from "../lib/gsap";

/** Headline text set line by line; each line rises into place when first seen. */
export default function Lines({ lines, reveal = true }: { lines: ReactNode[]; reveal?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !reveal || !window.matchMedia(MOTION_OK).matches) return;
    // Hidden only once we know it is still below the fold, so nothing blinks.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.in = "false";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.in = "true";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reveal]);

  return (
    <span ref={root} className="lines block">
      {lines.map((line, i) => (
        <span key={i} className="line" style={{ "--i": i } as React.CSSProperties}>
          <span>{line}</span>{" "}
        </span>
      ))}
    </span>
  );
}
