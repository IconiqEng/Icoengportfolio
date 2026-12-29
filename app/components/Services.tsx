"use client";

import { useEffect, useRef, useState } from "react";
import { services } from "../lib/content";
import { MOTION_OK, ScrollTrigger } from "../lib/gsap";
import Surface from "./engine/Surface";
import { useFormation } from "./engine/useFormation";
import StillWorld from "./StillWorld";

/** The window changes outline along with the object inside it. */
const outlines = [
  "3rem 12rem 3rem 3rem",
  "12rem 3rem 12rem 3rem",
  "14rem 14rem 3rem 3rem",
  "3rem",
  "3rem 14rem 14rem 14rem",
  "3rem 3rem 12rem 12rem",
  "14rem",
  "12rem 12rem 3rem 12rem",
];

/**
 * A list on one side, a live window on the other. Each service rebuilds the
 * same blocks into its own object. Scroll moves through them; a click jumps.
 */
export default function Services() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useFormation(section, services[active].formation);

  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => setActive(Math.min(services.length - 1, Math.floor(self.progress * services.length))),
    });
    return () => trigger.kill();
  }, []);

  const select = (index: number) => {
    const el = track.current;
    const travel = el ? el.offsetHeight - window.innerHeight : 0;
    // With reduced motion the track collapses, so the list works as a plain switcher.
    if (!el || travel < window.innerHeight) {
      setActive(index);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((index + 0.5) / services.length) * travel, behavior: "smooth" });
  };

  return (
    <section id="services" ref={section} className="z-2 on-paper fill">
      <div ref={track} className="services-track">
        <div className="services-view gutter">
          <div
            className="window services-window lg:order-2"
            style={{ "--shape": outlines[active] } as React.CSSProperties}
          >
            <StillWorld sizes="(min-width: 1024px) 48vw, 92vw" />
            <Surface scene="parts" zoom={1.34} />
          </div>
          <div className="flex flex-col lg:justify-center">
            <h2 className="font-display text-[clamp(1.7rem,min(3.4vw,6svh),3.6rem)] leading-none font-semibold tracking-[-0.05em]">
              What we <span className="soft">build</span>
            </h2>
            <ul className="services-list mt-[clamp(0.6rem,2.6svh,2rem)]">
              {services.map((service, i) => {
                const isActive = i === active;
                return (
                  <li key={service.title}>
                    <h3>
                      <button
                        type="button"
                        className="service-name"
                        data-active={isActive}
                        aria-expanded={isActive}
                        aria-controls={`service-${i}`}
                        onClick={() => select(i)}
                      >
                        {service.title}
                      </button>
                    </h3>
                    {/* CSS, not Framer: its height measuring interrupts smooth scrolling. */}
                    <div id={`service-${i}`} className="service-panel" data-active={isActive}>
                      <div>
                        <p className="max-w-[46ch] text-[clamp(0.95rem,2.1svh,1.15rem)] leading-normal">{service.description}</p>
                        <p className="pt-1.5 pb-3 font-serif text-[1.15rem] leading-snug italic">{service.tools.join(", ")}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
