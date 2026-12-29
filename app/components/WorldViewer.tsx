"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getWorld, paletteVars, worlds, type WorldId } from "../lib/worlds";
import { leave, visit, wear } from "./engine/actions";
import { live, redraw } from "./engine/store";
import { useSite } from "./engine/useSite";
import { Split } from "./Letters";
import WorldPicker from "./WorldPicker";

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${back ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Starts from the live value each time it is mounted. */
function Slider({ label, field }: { label: string; field: "amount" | "energy" }) {
  const [value, setValue] = useState(0.5);
  return (
    <label className="slider">
      {label}
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={value}
        onChange={(e) => {
          const next = Number(e.target.value);
          setValue(next);
          live[field] = next;
          redraw();
        }}
      />
    </label>
  );
}

/**
 * Controls for the full-screen world. The picture itself is the stage behind;
 * this native dialog brings focus trapping, Escape and an inert page for free.
 */
export default function WorldViewer({
  portals,
  onClosed,
}: {
  portals: RefObject<Map<WorldId, HTMLElement>>;
  onClosed: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const visiting = useSite("visiting");
  const wearing = useSite("world");
  const [last, setLast] = useState<WorldId>(visiting ?? "honey");
  const [shown, setShown] = useState(false);
  if (visiting && visiting !== last) setLast(visiting);
  const world = getWorld(last);
  const index = worlds.findIndex((w) => w.id === last);

  useEffect(() => {
    const el = dialog.current;
    if (!el?.open) el?.showModal();
    const timer = window.setTimeout(() => setShown(true), 550);
    return () => window.clearTimeout(timer);
  }, []);

  const go = (id: WorldId, at?: { x: number; y: number }) => {
    live.amount = 0.5;
    visit(id, at);
  };
  const step = (by: number) => go(worlds[(index + by + worlds.length) % worlds.length].id);

  const close = () => {
    setShown(false);
    const portal = portals.current.get(last) ?? null;
    // Come back out of the window we are now in, wherever it hangs.
    portal?.scrollIntoView({ block: "center", behavior: "instant" });
    leave(portal, () => {
      dialog.current?.close();
      portal?.closest("button")?.focus({ preventScroll: true });
      onClosed();
    });
  };

  return (
    <dialog
      ref={dialog}
      className="viewer on-ground"
      style={paletteVars(world.palette) as React.CSSProperties}
      aria-label={`${world.name}: ${world.kind}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).matches("input")) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <div className="viewer-ui" data-shown={shown}>
        <div className="flex items-start justify-between gap-4">
          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={last}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="viewer-name">
                  <span className="sr-only">{world.name}</span>
                  <span aria-hidden="true">
                    <Split text={world.name} />
                  </span>
                </h3>
                <p className="lede mt-3 max-w-[30ch] font-semibold">{world.line}</p>
                <p className="mt-2 max-w-[34ch]">{world.hint}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <button type="button" className="btn btn-primary btn-small" onClick={close}>
            Close
          </button>
        </div>

        <div className="viewer-panel on-paper">
          <div className="flex items-center gap-1 max-sm:w-full sm:gap-2">
            <button type="button" className="round-button max-sm:hidden" aria-label="Previous world" onClick={() => step(-1)}>
              <Arrow back />
            </button>
            <WorldPicker value={last} onPick={go} label="Worlds" className="justify-center max-sm:w-full max-sm:flex-nowrap" />
            <button type="button" className="round-button max-sm:hidden" aria-label="Next world" onClick={() => step(1)}>
              <Arrow />
            </button>
          </div>
          <div className="flex flex-wrap items-end justify-center gap-x-5 gap-y-2">
            <Slider key={`${last}-amount`} label={world.amountLabel} field="amount" />
            <Slider label="Speed" field="energy" />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="btn btn-quiet btn-small max-sm:px-4 max-sm:text-sm"
              onClick={() => {
                live.shuffle++;
                redraw();
              }}
            >
              Swap colours
            </button>
            <button
              type="button"
              className="btn btn-primary btn-small max-sm:px-4 max-sm:text-sm"
              onClick={() => {
                wear(last);
                close();
              }}
            >
              {wearing === last ? "The site wears this" : "Use on the whole site"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
