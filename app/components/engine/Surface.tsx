"use client";

import { useEffect, useRef, useState } from "react";
import { brandPalette, type Palette } from "../../lib/worlds";
import { redraw, surfaces, type SceneId, type SurfaceEntry } from "./store";

interface SurfaceProps {
  scene: SceneId;
  palette?: Palette;
  /** Follows the studio's sliders. */
  tuned?: boolean;
  zoom?: number;
  /** Ancestor whose hover wakes the scene; defaults to the canvas itself. */
  within?: string;
}

/** A live 3D window that takes the shape of whatever contains it. */
export default function Surface({ scene, palette = brandPalette, tuned = false, zoom = 1, within }: SurfaceProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const entry: SurfaceEntry = {
      canvas: el, scene, palette, tuned, zoom, visible: false, hovered: false, width: 0, height: 0, drawn: false,
      onDrawn: () => setDrawn(true),
    };
    surfaces.add(entry);
    const size = new ResizeObserver(() => {
      entry.width = el.clientWidth;
      entry.height = el.clientHeight;
      redraw();
    });
    const sight = new IntersectionObserver(
      ([e]) => {
        entry.visible = e.isIntersecting;
        redraw();
      },
      { rootMargin: "120px" },
    );
    size.observe(el);
    sight.observe(el);
    const area = (within ? el.closest<HTMLElement>(within) : null) ?? el;
    const on = () => {
      entry.hovered = true;
    };
    const off = () => {
      entry.hovered = false;
    };
    // `pointermove` covers a cursor that was already there when the window appeared.
    const wake = ["pointerenter", "pointermove", "pointerdown"] as const;
    wake.forEach((type) => area.addEventListener(type, on, { passive: true }));
    area.addEventListener("pointerleave", off);
    return () => {
      surfaces.delete(entry);
      size.disconnect();
      sight.disconnect();
      wake.forEach((type) => area.removeEventListener(type, on));
      area.removeEventListener("pointerleave", off);
    };
  }, [scene, palette, tuned, zoom, within]);

  return <canvas ref={canvas} className="surface" data-drawn={drawn} aria-hidden="true" />;
}
