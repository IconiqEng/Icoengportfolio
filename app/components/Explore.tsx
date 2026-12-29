"use client";

import { useRef, useState } from "react";
import { getWorld, paletteVars, type WorldId } from "../lib/worlds";
import Edge from "./Edge";
import { enter } from "./engine/actions";
import Surface from "./engine/Surface";
import { useSite } from "./engine/useSite";
import Letters, { Split } from "./Letters";
import Poster from "./Poster";
import WorldViewer from "./WorldViewer";

/** How each window hangs on the wall. No two share an outline. */
const hanging: Record<WorldId, { place: string; ratio: string; drop?: string; shape: string; hover: string }> = {
  honey: {
    place: "1 / span 5", ratio: "1", shape: "58% 42% 47% 53% / 46% 56% 44% 54%", hover: "44% 56% 58% 42% / 55% 43% 57% 45%",
  },
  ribbon: {
    place: "6 / span 3", ratio: "3 / 4.3", drop: "7vw", shape: "50% 50% 1.6rem 1.6rem / 35% 35% 1.6rem 1.6rem",
    hover: "1.6rem 1.6rem 50% 50% / 1.6rem 1.6rem 35% 35%",
  },
  murmur: { place: "9 / span 4", ratio: "1", shape: "50%", hover: "42%" },
  alphabet: { place: "1 / span 7", ratio: "2.05", drop: "1vw", shape: "14rem", hover: "4rem 14rem 4rem 14rem" },
  pavilion: { place: "8 / span 5", ratio: "1 / 1.08", drop: "-5vw", shape: "2rem 2rem 14rem 2rem", hover: "14rem 2rem 2rem 2rem" },
  bloom: { place: "1 / span 4", ratio: "1", drop: "-3vw", shape: "50% 3rem 50% 3rem", hover: "3rem 50% 3rem 50%" },
  hollow: { place: "5 / span 8", ratio: "1.95", shape: "3rem 3rem 50% 50% / 3rem 3rem 32% 32%", hover: "3rem" },
};
const order: WorldId[] = ["honey", "ribbon", "murmur", "alphabet", "pavilion", "bloom", "hollow"];

/** A gallery of living windows. Press one and it opens around you. */
export default function Explore() {
  const portals = useRef(new Map<WorldId, HTMLElement>());
  const live = useSite("status") !== "fallback";
  const [open, setOpen] = useState(false);

  return (
    <section id="explore" className="explore on-paper fill gutter">
      <Edge shape="hill" />
      <div className="grid items-end gap-6 lg:grid-cols-[1fr_22rem]">
        <h2 className="title">
          <Letters label="Explore Your Imagination" weights={[600, 800]}>
            <Split text="Explore Your" />{" "}
            <span className="soft">
              <Split text="Imagination" offset={11} />
            </span>
          </Letters>
        </h2>
        <p className="lede">
          {live
            ? "Seven worlds, all drawn live in your browser. Step into one, bend it, and dress this whole site in it if you like."
            : "Seven worlds we built for this site. Your browser can't run them live, so these are still pictures."}
        </p>
      </div>

      <div className="gallery">
        {order.map((id) => {
          const world = getWorld(id);
          const hang = hanging[id];
          const style = {
            ...paletteVars(world.palette),
            "--place": hang.place, "--ratio": hang.ratio, "--drop": hang.drop ?? "0", "--shape": hang.shape, "--shape-hover": hang.hover,
          } as React.CSSProperties;
          const inner = (
            <>
              <span
                className="window block"
                ref={(el) => {
                  if (el) portals.current.set(id, el);
                }}
              >
                <Poster world={id} sizes="(min-width: 1024px) 45vw, 92vw" />
                <Surface scene={id} within=".portal" />
              </span>
              <span className="mt-4 block text-(--paper-ink)">
                <span className="portal-name block">{world.name}</span>
                <span className="block font-semibold">{world.kind}</span>
              </span>
            </>
          );
          return live ? (
            <button
              key={id}
              type="button"
              className="portal"
              style={style}
              aria-label={`Step inside ${world.name}: ${world.kind}`}
              onClick={() => {
                const portal = portals.current.get(id);
                if (!portal) return;
                enter(id, portal);
                setOpen(true);
              }}
            >
              {inner}
            </button>
          ) : (
            <div key={id} className="portal" style={style}>
              {inner}
            </div>
          );
        })}
      </div>

      {open && <WorldViewer portals={portals} onClosed={() => setOpen(false)} />}
    </section>
  );
}
