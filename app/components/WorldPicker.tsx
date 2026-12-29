"use client";

import { getWorld, paletteVars, worlds, type WorldId } from "../lib/worlds";
import { useSite } from "./engine/useSite";

/** Outline of each world's swatch; also reused by the gallery windows. */
export const swatchShape: Record<WorldId, string> = {
  honey: "58% 42% 47% 53% / 46% 56% 44% 54%",
  ribbon: "50% 50% 0.7rem 0.7rem",
  murmur: "50%",
  bloom: "50% 0.6rem 50% 0.6rem",
  pavilion: "0.6rem",
  alphabet: "0.6rem 50% 50% 50%",
  hollow: "0.7rem 0.7rem 50% 50%",
};

interface WorldPickerProps {
  value: WorldId;
  onPick: (id: WorldId, at: { x: number; y: number }) => void;
  label: string;
  className?: string;
}

export default function WorldPicker({ value, onPick, label, className = "" }: WorldPickerProps) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap ${className}`}>
      {worlds.map((world) => (
        <button
          key={world.id}
          type="button"
          className="swatch-button"
          aria-pressed={world.id === value}
          aria-label={`${world.name}: ${world.kind}`}
          title={world.name}
          onClick={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            onPick(world.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
          }}
        >
          <span
            className="swatch"
            style={{ ...paletteVars(world.palette), "--shape": swatchShape[world.id] } as React.CSSProperties}
          />
        </button>
      ))}
    </div>
  );
}

/** Name and character of the world the site is wearing. */
export function CurrentWorld() {
  const world = getWorld(useSite("world"));
  return (
    <>
      <strong className="font-bold">{world.name}</strong>, {world.kind.toLowerCase()}
    </>
  );
}
