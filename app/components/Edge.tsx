"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "../lib/gsap";

/** Outlines of the soft borders between sections. `b` bends them while scrolling. */
const outlines = {
  hill: (b: number) => `M0 121V104C420 ${8 - b} 1020 ${8 - b} 1440 104V121Z`,
  swell: (b: number) => `M0 121V84C360 ${-14 - b} 900 ${132 + b * 0.5} 1440 34V121Z`,
  tide: (b: number) => `M0 121V30C280 ${104 + b * 0.6} 600 ${122 + b * 0.4} 880 ${62 - b * 0.4}S1290 ${-6 - b} 1440 52V121Z`,
};

/** The top edge of a section: a soft curve that stretches with scroll speed. */
export default function Edge({ shape }: { shape: keyof typeof outlines }) {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = path.current;
    if (!el || !window.matchMedia(MOTION_OK).matches) return;
    const state = { bend: 0 };
    const draw = () => el.setAttribute("d", outlines[shape](state.bend));
    const trigger = ScrollTrigger.create({
      trigger: el.ownerSVGElement,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const bend = gsap.utils.clamp(-46, 46, self.getVelocity() / 45);
        if (Math.abs(bend) < Math.abs(state.bend)) return;
        gsap.killTweensOf(state);
        gsap
          .timeline()
          .to(state, { bend, duration: 0.18, ease: "power2.out", onUpdate: draw })
          .to(state, { bend: 0, duration: 1.3, ease: "elastic.out(1, 0.35)", onUpdate: draw });
      },
    });
    return () => {
      trigger.kill();
      gsap.killTweensOf(state);
    };
  }, [shape]);

  return (
    <svg className="edge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path ref={path} d={outlines[shape](0)} />
    </svg>
  );
}
