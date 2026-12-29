"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION_OK } from "../lib/gsap";
import { pointer } from "./engine/store";

/** Splits text into letters, keeping words whole and screen readers happy. */
function split(text: string, offset: number) {
  let i = offset;
  return text.split(" ").map((word, w, all) => (
    <span key={w}>
      <span className="word">
        {[...word].map((letter, l) => (
          <span key={l} className="letter" style={{ "--i": i++ } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
      {w < all.length - 1 && " "}
    </span>
  ));
}

export function Split({ text, offset = 0 }: { text: string; offset?: number }) {
  return <>{split(text, offset)}</>;
}

interface LettersProps {
  /** What is read aloud; the visible letters are hidden from assistive tech. */
  label: string;
  className?: string;
  /** Letters gain weight as the cursor passes. [resting, nearest]. */
  weights?: [number, number];
  /** Assemble when scrolled into view. */
  reveal?: boolean;
  children: ReactNode;
}

/** Type that reacts: letters assemble on arrival and swell near the cursor. */
export default function Letters({ label, className = "", weights, reveal = true, children }: LettersProps) {
  const root = useRef<HTMLSpanElement>(null);
  const rest = weights?.[0];
  const peak = weights?.[1];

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
      { rootMargin: "0px 0px -14% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reveal]);

  useEffect(() => {
    const el = root.current;
    if (!el || rest === undefined || peak === undefined) return;
    if (!window.matchMedia(`${MOTION_OK} and (hover: hover)`).matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>(".letter")];
    const levels = letters.map(() => 0);
    let visible = false;
    const tick = () => {
      if (!visible) return;
      const boxes = letters.map((l) => l.getBoundingClientRect());
      letters.forEach((letter, i) => {
        const b = boxes[i];
        const d = Math.hypot(pointer.x - b.left - b.width / 2, pointer.y - b.top - b.height / 2) / (b.height * 1.15);
        const goal = pointer.active ? Math.exp(-d * d) : 0;
        if (Math.abs(goal - levels[i]) < 0.004) return;
        levels[i] += (goal - levels[i]) * 0.14;
        letter.style.fontWeight = String(Math.round(rest + (peak - rest) * levels[i]));
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [rest, peak]);

  return (
    <span ref={root} className={`letters ${className}`}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
