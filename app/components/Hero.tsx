"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "../lib/gsap";
import { settle, wear } from "./engine/actions";
import { live, redraw, watchOpening } from "./engine/store";
import { useSite } from "./engine/useSite";
import Letters, { Split } from "./Letters";
import StillWorld from "./StillWorld";
import WorldPicker, { CurrentWorld } from "./WorldPicker";

/** The headline, in front of a world the visitor can swap for another. */
export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const world = useSite("world");

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const place = () => settle();
    settle("hero");
    window.addEventListener("resize", place);
    const stop = watchOpening(el);

    const mm = gsap.matchMedia(el);
    mm.add(MOTION_OK, () => {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.4 },
        })
        .fromTo(live, { heroExit: 0 }, { heroExit: 1, onUpdate: redraw }, 0)
        // Each line leaves at its own pace.
        .to(".line:nth-child(1)", { xPercent: -14 }, 0)
        .to(".line:nth-child(2)", { xPercent: 26 }, 0)
        .to(".line:nth-child(3)", { xPercent: -5 }, 0);
    });
    return () => {
      window.removeEventListener("resize", place);
      stop();
      mm.revert();
    };
  }, []);

  return (
    <section id="home" ref={section} className="hero gutter on-ground">
      <div className="hero-still" aria-hidden="true">
        <StillWorld sizes="62rem" />
      </div>
      <h1 className="hero-title">
        <Letters label="We engineer iconic websites" weights={[600, 800]} reveal={false}>
          <span className="line">
            <Split text="We engineer" />
          </span>
          <span className="line soft">
            <Split text="iconic" offset={10} />
          </span>
          <span className="line">
            <Split text="websites" offset={16} />
          </span>
        </Letters>
      </h1>
      <div className="hero-foot">
        <div>
          <p className="lede max-w-[34ch]">
            We don&rsquo;t just build websites. We create digital experiences that make businesses stand out.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-primary">
              Start your project
            </a>
            <a href="#projects" className="btn btn-quiet">
              Explore our work
            </a>
          </div>
        </div>
        <div className="rounded-[2rem_2rem_0.9rem_2rem] bg-(--paper) p-4 text-(--paper-ink) lg:p-5">
          <p className="px-1 text-[0.95rem]">
            You&rsquo;re in <CurrentWorld />. Try another:
          </p>
          <WorldPicker value={world} onPick={wear} label="Choose a world" className="mt-2 gap-0.5 max-sm:flex-nowrap max-sm:justify-between" />
        </div>
      </div>
    </section>
  );
}
