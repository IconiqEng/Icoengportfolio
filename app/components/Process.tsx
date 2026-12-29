"use client";

import { useEffect, useRef, useState } from "react";
import { processSteps } from "../lib/content";
import { gsap, ScrollTrigger } from "../lib/gsap";
import Edge from "./Edge";
import Surface from "./engine/Surface";
import { useFormation } from "./engine/useFormation";
import Letters, { Split } from "./Letters";
import StillWorld from "./StillWorld";

/** From rough stone to polished disc, as the idea takes shape. */
const outlines = [
  "61% 39% 52% 48% / 44% 59% 41% 56%",
  "2.5rem",
  "2.5rem 50% 2.5rem 2.5rem",
  "2.5rem 50% 2.5rem 50%",
  "50% 50% 50% 2.5rem",
  "50%",
];
const RADIUS = 48;

/**
 * One build, six stages: the same blocks go from loose rubble to grid, page,
 * structure, tested structure and finally the finished mark. The ring around
 * them closes as the journey does.
 */
export default function Process() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useFormation(section, processSteps[active].formation);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".journey-step").forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        });
      });
      gsap.fromTo(
        ".journey-line",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: ".journey-steps", start: "top 62%", end: "bottom 62%", scrub: true },
        },
      );
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" ref={section} className="process on-ground fill gutter">
      <Edge shape="swell" />
      <h2 className="title max-w-[12ch]">
        <Letters label="From loose idea to live product" weights={[600, 800]}>
          <Split text="From" />{" "}
          <span className="soft">
            <Split text="loose idea" offset={4} />
          </span>{" "}
          <Split text="to live product" offset={13} />
        </Letters>
      </h2>
      <div className="journey">
        <div className="journey-hub" aria-hidden="true">
          <svg className="journey-orbit" viewBox="-52 -52 104 104" fill="none">
            <circle r={RADIUS} stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.5" />
            <circle className="journey-line" r={RADIUS} stroke="currentColor" strokeWidth="1.1" pathLength={1} strokeDasharray="1" strokeLinecap="round" />
            {processSteps.map((step, i) => {
              const a = ((i + 1) / processSteps.length) * Math.PI * 2;
              return (
                <circle
                  key={step.title}
                  cx={(Math.cos(a) * RADIUS).toFixed(3)}
                  cy={(Math.sin(a) * RADIUS).toFixed(3)}
                  r={i === active ? 3 : 1.7}
                  fill={i <= active ? "currentColor" : "var(--ground)"}
                  stroke="currentColor"
                  strokeWidth="0.6"
                  style={{ transition: "r 0.5s var(--spring), fill 0.3s" }}
                />
              );
            })}
          </svg>
          <div className="window journey-window" style={{ "--shape": outlines[active] } as React.CSSProperties}>
            <StillWorld sizes="(min-width: 1024px) 30vw, 62vw" />
            <Surface scene="parts" zoom={1.24} />
          </div>
        </div>
        <ol className="journey-steps">
          {processSteps.map((step, i) => (
            <li key={step.title} className="journey-step" data-active={i === active}>
              <span className="journey-number" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.045em] lg:text-[clamp(1.7rem,2.3vw,2.6rem)] lg:leading-[1.08]">
                {step.title}
              </h3>
              <p className="lede mt-3 max-w-[40ch]">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
