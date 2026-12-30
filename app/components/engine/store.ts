import type { Palette, WorldId } from "../../lib/worlds";
import type { FormationId } from "./formations";

/** The studio's motion styles, plus the scenes the content sections use. */
export type SceneId = WorldId | "atelier" | "parts" | "mark";

/**
 * Discrete state that React components read. Everything that changes every
 * frame lives in `live` instead, so scrolling never re-renders the page.
 */
interface Site {
  motion: boolean;
  status: "loading" | "ready" | "fallback";
  /** Motion style the visitor added to their brief from the studio. */
  style: WorldId | null;
}

let site: Site = { motion: true, status: "loading", style: null };
const listeners = new Set<() => void>();

export const getSite = () => site;
export function setSite(patch: Partial<Site>) {
  site = { ...site, ...patch };
  live.dirty = 3;
  listeners.forEach((l) => l());
}
export function subscribeSite(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export type Locked = [boolean, boolean, boolean, boolean];

/** Per-frame values shared between the page and the render loop. */
export const live = {
  /** Frames still to draw while motion is off. */
  dirty: 3,
  /** 0..1 as the hero scrolls away. */
  heroExit: 0,
  /** Studio controls, 0..1 with 0.5 as the resting value. */
  amount: 0.5,
  energy: 0.5,
  shuffle: 0,
  formation: "website" as FormationId,
  locked: [false, false, false, false] as Locked,
};

/** Sets the studio's controls. */
export const tune = (values: Partial<Pick<typeof live, "amount" | "energy" | "shuffle">>) => {
  Object.assign(live, values);
  redraw();
};

/** Asks for a few more frames, for changes made while motion is off. */
export const redraw = () => {
  live.dirty = 3;
};

/** A live 3D window somewhere in the page. */
export interface SurfaceEntry {
  canvas: HTMLCanvasElement;
  scene: SceneId;
  palette: Palette;
  /** Follows the studio's sliders. */
  tuned: boolean;
  visible: boolean;
  hovered: boolean;
  width: number;
  height: number;
  zoom: number;
  drawn: boolean;
  onDrawn: () => void;
}
export const surfaces = new Set<SurfaceEntry>();

/** Pointer in page pixels, tracked on window because canvases ignore events. */
export const pointer = { x: 0, y: 0, active: false, pressed: 0 };
export function trackPointer() {
  const move = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };
  const down = (e: PointerEvent) => {
    move(e);
    // Using a control is not the same as pressing the scenery.
    if (!(e.target as Element).closest?.("button, a, input, select, textarea, label")) pointer.pressed++;
  };
  const leave = () => {
    pointer.active = false;
  };
  const up = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") leave();
  };
  const root = document.documentElement;
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointerup", up, { passive: true });
  window.addEventListener("pointercancel", leave);
  root.addEventListener("pointerleave", leave);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", leave);
    root.removeEventListener("pointerleave", leave);
  };
}
