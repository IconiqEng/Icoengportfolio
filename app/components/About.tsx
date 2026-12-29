"use client";

import { useEffect, useRef } from "react";
import { showcaseProjects } from "../lib/content";
import { gsap, MOTION_OK } from "../lib/gsap";
import { getWorld, paletteVars, worlds, type WorldId } from "../lib/worlds";
import Edge from "./Edge";
import Surface from "./engine/Surface";
import { useSite } from "./engine/useSite";
import Poster from "./Poster";

type Piece = string | { shape: string; width: string };

/** The studio's belief, with small live windows set into the line like words. */
const statement: Piece[] = [
  "Most websites get a glance. We build the ones people",
  { shape: "1em", width: "2.1em" },
  "move through, play with",
  { shape: "50% 50% 0.2em 0.2em", width: "1.05em" },
  "and come back to, because a business that feels different",
  { shape: "0.5em 0.12em 0.5em 0.5em", width: "1.9em" },
  "gets chosen.",
];

const stats = [
  {
    value: showcaseProjects.length,
    suffix: "",
    label: "live projects on this page, open to explore",
    shape: "58% 42% 47% 53% / 46% 56% 44% 54%",
    width: "clamp(8.5rem, 14vw, 15rem)",
    tint: "var(--a)",
  },
  {
    value: new Set(showcaseProjects.map((p) => p.category)).size,
    suffix: "",
    label: "industries served, from fitness to real estate",
    shape: "999px 999px 1.6rem 1.6rem",
    width: "clamp(8rem, 12vw, 13rem)",
    tint: "color-mix(in srgb, var(--ground) 70%, var(--paper))",
  },
  {
    value: 24,
    suffix: "h",
    label: "typical reply time on business days",
    shape: "999px",
    width: "clamp(14rem, 21vw, 24rem)",
    tint: "var(--b)",
  },
];

/** Three worlds other than the one already behind the headline. */
function guests(current: WorldId) {
  const start = worlds.findIndex((w) => w.id === current);
  return [1, 4, 5].map((n) => worlds[(start + n) % worlds.length]);
}

export default function About() {
  const section = useRef<HTMLElement>(null);
  const windows = guests(useSite("world"));

  useEffect(() => {
    const mm = gsap.matchMedia(section);
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        ".about-word",
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".about-statement", start: "top 78%", end: "bottom 55%", scrub: 0.4 },
        },
      );
      gsap.from(".stat-shape", {
        scale: 0.3,
        rotation: (i) => [-50, 24, -12][i],
        duration: 1.5,
        stagger: 0.12,
        ease: "elastic.out(1, 0.6)",
        scrollTrigger: { trigger: ".about-stats", start: "top 82%" },
      });
    });
    return () => mm.revert();
  }, []);

  let window3d = 0;
  return (
    <section id="about" ref={section} className="about on-paper fill gutter">
      <Edge shape="swell" />
      <h2 className="sr-only">About IconiqEng</h2>
      <p className="about-statement">
        <span className="sr-only">{statement.filter((s) => typeof s === "string").join(" ")}</span>
        <span aria-hidden="true">
          {statement.map((piece, i) => {
            if (typeof piece === "string")
              return piece.split(" ").map((word, w) => (
                <span key={`${i}-${w}`} className="about-word">
                  {word}{" "}
                </span>
              ));
            const world = getWorld(windows[window3d++].id);
            return (
              <span key={i}>
                <span
                  className="window about-window"
                  style={{ ...paletteVars(world.palette), "--shape": piece.shape, "--w": piece.width } as React.CSSProperties}
                >
                  <Poster world={world.id} sizes="12rem" />
                  <Surface key={world.id} scene={world.id} zoom={1.25} />
                </span>{" "}
              </span>
            );
          })}
        </span>
      </p>

      <div className="mt-[clamp(4rem,9vw,9rem)] grid gap-14 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-24">
        <p className="lede max-w-[46ch]">
          IconiqEng is a full-stack development studio based in India. We take digital products from concept to
          deployment: the design people see, the code that runs it, the cloud it lives on and the care it needs
          afterwards.
        </p>
        <dl className="about-stats grid grid-cols-2 gap-x-4 gap-y-10 sm:flex sm:flex-wrap sm:gap-x-8 xl:justify-end">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end last:col-span-2">
              <dt className="mt-4 max-w-[15ch] font-semibold sm:max-w-[20ch]">{stat.label}</dt>
              <dd
                className="stat-shape"
                style={{ "--shape": stat.shape, "--w": stat.width, "--tint": stat.tint } as React.CSSProperties}
              >
                {stat.value}
                {stat.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
