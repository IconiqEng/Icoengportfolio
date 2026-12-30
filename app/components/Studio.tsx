"use client";

import { useState } from "react";
import { getWorld, worlds, type WorldId } from "../lib/worlds";
import { live, setSite, tune } from "./engine/store";
import Surface from "./engine/Surface";
import { useSite } from "./engine/useSite";
import Lines from "./Lines";
import Poster from "./Poster";

function Slider({ label, field }: { label: string; field: "amount" | "energy" }) {
  const [value, setValue] = useState(live[field]);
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
          tune({ [field]: next });
        }}
      />
    </label>
  );
}

/** Seven ways a site can move, to try out and to add to the brief. */
export default function Studio() {
  const [id, setId] = useState<WorldId>("ribbon");
  const chosen = useSite("style");
  const running = useSite("status") !== "fallback";
  const world = getWorld(id);

  const pick = (next: WorldId) => {
    tune({ amount: 0.5, shuffle: 0 });
    setId(next);
  };

  return (
    <section id="studio" className="studio gutter">
      <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <h2 className="title">
          <Lines lines={["Not every site needs motion.", <em key="b">If yours does, try some.</em>]} />
        </h2>
        <p className="lede max-w-[26rem]">
          Seven styles{running ? ", all running live. Adjust one, then add it to your brief so we know what you have in mind" : ". Add one to your brief so we know what you have in mind"}.
        </p>
      </div>

      <div className="studio-grid mt-10 lg:mt-16">
        <div role="group" aria-label="Motion styles" className="style-list">
          {worlds.map((w) => (
            <button key={w.id} type="button" className="style-button" aria-pressed={w.id === id} onClick={() => pick(w.id)}>
              <span className="ball" />
              {w.name}
            </button>
          ))}
        </div>

        <div>
          <div className="window studio-window" style={{ "--field": world.palette.ground } as React.CSSProperties}>
            {/* A new window for each style, so its picture shows until it runs. */}
            <div key={id} className="absolute inset-0">
              <Poster scene={id} sizes="(min-width: 1024px) 66vw, 92vw" />
              <Surface scene={id} palette={world.palette} tuned />
            </div>
          </div>
          <div className="mt-6 grid gap-x-12 gap-y-6 xl:grid-cols-[minmax(0,1fr)_auto]">
            <div aria-live="polite">
              <p className="lede font-semibold">{world.line}</p>
              <p className="mt-1">Suits: {world.suits.charAt(0).toLowerCase() + world.suits.slice(1)}</p>
              <p className="muted needs-stage mt-1">{world.hint}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-[10rem_10rem_auto] sm:items-end">
              <div className="needs-stage grid grid-cols-2 gap-5 sm:contents">
                <Slider key={id} label={world.amountLabel} field="amount" />
                <Slider label="Speed" field="energy" />
              </div>
              <button
                type="button"
                className="btn btn-quiet btn-small needs-stage"
                onClick={() => tune({ shuffle: live.shuffle + 1 })}
              >
                Swap colours
              </button>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" className="btn" aria-pressed={chosen === id} onClick={() => setSite({ style: chosen === id ? null : id })}>
              {chosen === id ? "Remove from my brief" : "Add to my brief"}
            </button>
            <p role="status">
              {chosen && (
                <>
                  {getWorld(chosen).name} is in your brief.{" "}
                  <a className="text-link font-semibold" href="#contact">
                    Go to the form
                  </a>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
