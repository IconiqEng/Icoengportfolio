"use client";

import { useEffect, useRef, useState } from "react";
import { processSteps } from "../lib/content";
import { gsap, ScrollTrigger } from "../lib/gsap";
import Surface from "./engine/Surface";
import { useFormation } from "./engine/useFormation";
import Lines from "./Lines";

const COUNT = processSteps.length;
/** Height of the climbing line at 0..1 along it, in a 1000 by 100 drawing. */
const climb = (t: number) => ({ x: 70 + t * 860, y: 72 - 62 * t ** 1.6 });
const route = Array.from({ length: 41 }, (_, i) => climb(i / 40))
  .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
  .join("");
const at = (t: number) => {
  const { x, y } = climb(t);
  return { left: `${x / 10}%`, top: `${y}%` };
};

/** Shows the line only as far as the ball has rolled. */
const passed = (t: number) => `inset(-10% ${(100 - climb(t).x / 10).toFixed(2)}% -10% 0)`;

/** Same condition as the stylesheet: elsewhere the steps are a plain numbered list. */
const PINNED = "(min-width: 64rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)";

/** Scrolling rolls the ball up the line; each stop shows a step and what it looks like. */
export default function Workflow() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const done = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(0);
  useFormation(section, processSteps[active].formation);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PINNED, () => {
      const trigger = ScrollTrigger.create({
        trigger: track.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: ({ progress }) => {
          setActive(Math.min(COUNT - 1, Math.floor(progress * COUNT)));
          const t = gsap.utils.clamp(0, 1, (progress * COUNT - 0.5) / (COUNT - 1));
          if (ball.current) Object.assign(ball.current.style, at(t));
          if (done.current) done.current.style.clipPath = passed(t);
        },
      });
      return () => trigger.kill();
    });
    return () => mm.revert();
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / COUNT) * (el.offsetHeight - window.innerHeight) });
  };

  return (
    <section id="workflow" ref={section} className="workflow gutter">
      <div ref={track} className="workflow-track">
        <div className="workflow-view">
          <h2 className="title">
            <Lines lines={["Six steps from first call", <em key="b">to a site that&rsquo;s looked after.</em>]} />
          </h2>
          <ol className="steps">
            {processSteps.map((step, i) => (
              <li key={step.title} className="step" data-active={i === active}>
                <h3 className="heading">{step.title}</h3>
                <p className="max-lg:mt-1.5">{step.description}</p>
              </li>
            ))}
          </ol>
          <div className="window workflow-window needs-stage">
            <Surface scene="parts" />
          </div>
          <div className="path">
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={route} stroke="var(--sage)" />
            </svg>
            <svg ref={done} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" style={{ clipPath: passed(0) }}>
              <path d={route} stroke="var(--olive)" />
            </svg>
            {processSteps.map((step, i) => (
              <button
                key={step.title}
                type="button"
                className="path-stop"
                data-done={i <= active}
                aria-label={`Go to step ${i + 1}: ${step.title}`}
                aria-current={i === active ? "step" : undefined}
                style={at(i / (COUNT - 1))}
                onClick={() => go(i)}
              >
                {step.title}
              </button>
            ))}
            <span ref={ball} className="path-ball" style={at(0)} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
