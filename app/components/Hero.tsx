"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "../lib/gsap";
import { live, redraw } from "./engine/store";
import Surface from "./engine/Surface";
import Lines from "./Lines";
import Poster from "./Poster";

const note =
  "For founders, growing companies and established businesses. We start with what your website has to do, then design it, build it and stay on after launch.";

/** What we do, for whom, and three real projects to show for it. */
export default function Hero() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(section);
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        live,
        { heroExit: 0 },
        {
          heroExit: 1, ease: "none", onUpdate: redraw,
          scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: 0.4 },
        },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="home" ref={section} className="hero gutter">
      <div className="hero-text">
        <h1 className="hero-title">
          <Lines reveal={false} lines={["Digital experiences", "built to move", "businesses forward."]} />
        </h1>
        <div className="hero-late mt-7 max-w-[34rem] lg:mt-9 lg:max-w-[min(34rem,36vw)]">
          <p className="lede">
            We design and develop thoughtful websites and digital products that help businesses communicate better, connect
            with their customers, and grow online.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 max-lg:gap-2 max-lg:[&_.btn]:px-5">
            <a href="#contact" className="btn">
              Start a project
            </a>
            <a href="#work" className="btn btn-quiet">
              Explore our work
            </a>
          </div>
          <p className="muted mt-7 max-lg:hidden">{note}</p>
        </div>
      </div>
      <div className="hero-art">
        <Poster scene="atelier" sizes="(min-width: 1024px) 57vw, 100vw" first />
        <Surface scene="atelier" within=".hero" />
      </div>
      {/* On a phone the picture comes first, so it shows without scrolling. */}
      <p className="muted lg:hidden">{note}</p>
    </section>
  );
}
