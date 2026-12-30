"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { otherProjects, shownProjects, type ShownProject } from "../lib/content";
import { gsap, MOTION_OK } from "../lib/gsap";
import Lines from "./Lines";

const spring = { stiffness: 140, damping: 20, mass: 0.6 };

/** The real page behind glass: it scrolls as you scroll, and leans towards the cursor. */
function Shot({ project, wide }: { project: ShownProject; wide: boolean }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const near = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [0, 1], [-3.5, 3.5]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [3, -3]), spring);
  const phoneX = useSpring(useTransform(px, [0, 1], [-10, 10]), spring);
  const phoneY = useSpring(useTransform(py, [0, 1], [-8, 8]), spring);
  const cueX = useSpring(x, { stiffness: 420, damping: 34 });
  const cueY = useSpring(y, { stiffness: 420, damping: 34 });
  const cue = useSpring(near, { stiffness: 300, damping: 26 });

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - box.left;
    const cy = e.clientY - box.top;
    px.set(cx / box.width);
    py.set(cy / box.height);
    x.set(cx + 16);
    y.set(cy + 18);
    if (!near.get()) {
      // The label starts at the cursor instead of flying in from its last place.
      cueX.jump(cx + 16);
      cueY.jump(cy + 18);
      near.set(1);
    }
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
    near.set(0);
  };

  return (
    <div className="shot">
      <motion.a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="shot-link"
        style={{ rotateX, rotateY }}
        onPointerMove={move}
        onPointerLeave={reset}
      >
        <span className="sr-only">Open {project.title} (new tab)</span>
        <span className="shot-view">
          <Image
            className="shot-page"
            src={project.shot.src}
            alt=""
            width={project.shot.width}
            height={project.shot.height}
            sizes={wide ? "(min-width: 1024px) 88vw, 94vw" : "(min-width: 1024px) 60vw, 94vw"}
          />
        </span>
        {project.phone && (
          <motion.span className="shot-phone" style={{ x: phoneX, y: phoneY, z: 50 }}>
            <Image src={project.phone} alt="" width={640} height={1385} sizes="(min-width: 1024px) 16vw, 21vw" />
          </motion.span>
        )}
        <motion.span className="shot-cue" aria-hidden="true" style={{ x: cueX, y: cueY, scale: cue, opacity: cue, z: 60, originX: 0, originY: 0 }}>
          Open the live site
        </motion.span>
      </motion.a>
    </div>
  );
}

function Story({ project }: { project: ShownProject }) {
  return (
    <div className="story">
      <div>
        <h3 className="font-display text-[clamp(1.7rem,2.8vw,2.9rem)] leading-[1.1] tracking-[-0.012em]">{project.title}</h3>
        <p className="muted mt-3">{project.category}</p>
        <p className="mt-6 max-lg:hidden">
          <a className="btn btn-small" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            Open the live site<span className="sr-only">: {project.title} (new tab)</span>
          </a>
        </p>
      </div>
      <div className="max-lg:mt-6 lg:mt-7">
        <h4 className="font-bold">The challenge</h4>
        <p className="mt-1.5">{project.challenge}</p>
        <h4 className="mt-5 font-bold">What we delivered</h4>
        <p className="mt-1.5">{project.solution}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Features">
          {project.features.map((f) => (
            <li key={f} className="chip">
              {f}
            </li>
          ))}
        </ul>
        <p className="muted mt-5">Built with {project.tech.join(", ")}</p>
        <p className="mt-6 lg:hidden">
          <a className="btn btn-small" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            Open the live site<span className="sr-only">: {project.title} (new tab)</span>
          </a>
        </p>
      </div>
    </div>
  );
}

export default function Work() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(section);
    mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>(".shot-view").forEach((view) => {
        const page = view.querySelector<HTMLElement>(".shot-page");
        if (!page) return;
        // Far enough to show the next part of the page, slow enough to read it.
        const travel = () => -Math.min(page.offsetHeight - view.offsetHeight, view.offsetHeight * 1.15);
        gsap.fromTo(
          page,
          { y: 0 },
          {
            y: travel, ease: "none",
            scrollTrigger: { trigger: view, start: "top 45%", end: "bottom 5%", scrub: 0.6, invalidateOnRefresh: true },
          },
        );
        gsap.fromTo(
          view,
          { clipPath: "inset(12% 7% 0% 7% round 2rem)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none",
            scrollTrigger: { trigger: view, start: "top 100%", end: "top 55%", scrub: 0.4 },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="work" ref={section} className="work field-block on-olive">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <h2 className="title">
          <Lines lines={["Five projects", <em key="b">you can open right now.</em>]} />
        </h2>
        <p className="lede max-w-[26rem]">
          These are the real sites, on desktop and on a phone. Scroll and the pages scroll with you.
        </p>
      </div>
      <div className="max-lg:-mt-6">
        {shownProjects.map((project, i) => (
          <article key={project.slug} id={project.slug} className="project">
            <Shot project={project} wide={i === 0} />
            <Story project={project} />
          </article>
        ))}
      </div>

      <div className="mt-28 border-t border-(--line) pt-10 lg:mt-40">
        <h3 className="heading">Two more, without a public link</h3>
        <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-2">
          {otherProjects.map((project) => (
            <article key={project.slug} id={project.slug}>
              <h4 className="font-display text-[1.4rem] leading-tight">{project.title}</h4>
              <p className="muted">{project.category}</p>
              <p className="mt-3 max-w-[36rem]">
                {project.challenge} {project.solution}
              </p>
              <p className="muted mt-3">Built with {project.tech.join(", ")}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
