"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { motion, type MotionStyle, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { otherProjects, showcaseProjects, type Project } from "../lib/content";
import { gsap, MOTION_OK } from "../lib/gsap";
import Edge from "./Edge";
import Letters, { Split } from "./Letters";
import ProjectDialog from "./ProjectDialog";

/** Every project hangs in a frame of its own. [desktop, phone] */
const frames: [string, string][] = [
  ["2rem 9rem 2rem 2rem", "1.4rem 4rem 1.4rem 1.4rem"],
  ["9rem 2rem 2rem 2rem", "4rem 1.4rem 1.4rem 1.4rem"],
  ["2rem 2rem 9rem 2rem", "1.4rem 1.4rem 4rem 1.4rem"],
  ["5rem 2rem 5rem 2rem", "2.6rem 1.2rem 2.6rem 1.2rem"],
  ["2rem 2rem 2rem 9rem", "1.4rem 1.4rem 1.4rem 4rem"],
];

/** Large preview that tilts towards the cursor and catches the light. */
function Preview({ project, frame, onOpen }: { project: Project; frame: [string, string]; onOpen: () => void }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 20 };
  const rotateX = useSpring(useTransform(py, [0, 1], [5, -5]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), spring);
  const lightX = useTransform(px, (v) => v * 100);
  const lightY = useTransform(py, (v) => v * 100);
  const sheen = useMotionTemplate`radial-gradient(38% 55% at ${lightX}% ${lightY}%, rgb(255 255 255 / 0.2), transparent 70%)`;

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - box.left) / box.width);
    py.set((e.clientY - box.top) / box.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.button
      type="button"
      className="work-preview group"
      style={{ rotateX, rotateY, transformPerspective: 1100, "--shape": frame[0], "--shape-small": frame[1] } as MotionStyle}
      onPointerMove={move}
      onPointerLeave={reset}
      onClick={onOpen}
      aria-label={`${project.title}: view project details`}
    >
      <Image
        src={project.previewImage!}
        alt=""
        fill
        sizes="(min-width: 1024px) 64vw, 100vw"
        className="object-cover object-top transition-transform duration-1000 ease-out-expo group-hover:scale-[1.04]"
      />
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: sheen }}
      />
    </motion.button>
  );
}

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Project | null>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(section);
    mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
      const row = track.current;
      if (!row) return;
      const panels = gsap.utils.toArray<HTMLElement>(".work-frame", row);
      const travel = () => row.scrollWidth - window.innerWidth;

      // Panels turn to face the visitor as they reach the middle, like a gallery wall.
      const face = () => {
        const centre = window.innerWidth / 2;
        for (const panel of panels) {
          const box = panel.parentElement!.getBoundingClientRect();
          const offset = gsap.utils.clamp(-1, 1, (box.left + box.width / 2 - centre) / window.innerWidth);
          panel.style.transform = `perspective(1400px) translateZ(${Math.abs(offset) * -260}px) rotateY(${offset * -34}deg)`;
        }
      };

      gsap.to(row, {
        x: () => -travel(),
        ease: "none",
        onUpdate: face,
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: face,
        },
      });

      // Tabbing to an off-screen project brings it into view.
      const onFocus = (e: FocusEvent) => {
        const panel = (e.target as HTMLElement).closest<HTMLElement>(".work-panel");
        const root = section.current;
        if (!panel || !root || !(e.target as HTMLElement).matches(":focus-visible")) return;
        const progress = gsap.utils.clamp(
          0, 1, (panel.offsetLeft + panel.offsetWidth / 2 - window.innerWidth / 2) / travel(),
        );
        const top = root.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + progress * (root.offsetHeight - window.innerHeight) });
      };
      row.addEventListener("focusin", onFocus);
      return () => {
        row.removeEventListener("focusin", onFocus);
        for (const panel of panels) panel.style.transform = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="projects" ref={section} className="work on-deep fill">
      <Edge shape="tide" />
      <div className="work-view">
        <h2 className="title gutter">
          <Letters label="Our work, out in the world" weights={[600, 800]}>
            <Split text="Our work, out in the" />{" "}
            <span className="soft">
              <Split text="world" offset={16} />
            </span>
          </Letters>
        </h2>
        <div ref={track} className="work-row">
          {showcaseProjects.map((project, i) => (
            <article key={project.title} className="work-panel">
              <div className="work-frame">
                <Preview project={project} frame={frames[i % frames.length]} onOpen={() => setSelected(project)} />
              </div>
              <div className="work-caption">
                <div>
                  <h3 className="font-display text-3xl font-semibold tracking-[-0.045em] lg:text-[2.6rem]">{project.title}</h3>
                  <p className="mt-2 font-serif text-[1.4rem] leading-tight italic">{project.category}</p>
                </div>
                <div className="max-w-[48ch]">
                  <p>{project.description}</p>
                  <p className="mt-3 flex flex-wrap gap-x-7 gap-y-2 font-semibold">
                    {project.liveUrl && (
                      <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        Visit live site<span className="sr-only">: {project.title} (opens in a new tab)</span>
                      </a>
                    )}
                    <button type="button" className="text-link" onClick={() => setSelected(project)}>
                      Project details<span className="sr-only">: {project.title}</span>
                    </button>
                  </p>
                </div>
              </div>
            </article>
          ))}
          {otherProjects.length > 0 && (
            <div className="work-panel work-more">
              <h3 className="font-display text-3xl font-semibold tracking-[-0.045em] lg:text-[2.6rem]">Also in the portfolio</h3>
              <ul className="mt-8 flex flex-col gap-8">
                {otherProjects.map((project) => (
                  <li key={project.title}>
                    <button
                      type="button"
                      className="text-link text-left font-display text-2xl font-semibold"
                      onClick={() => setSelected(project)}
                    >
                      {project.title}
                    </button>
                    <p className="mt-2 max-w-[40ch]">{project.description}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
