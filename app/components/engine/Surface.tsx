"use client";

import { useEffect, useRef, useState } from "react";
import { redraw, surfaces, type SceneId, type SurfaceEntry } from "./store";

interface SurfaceProps {
  scene: SceneId;
  zoom?: number;
  className?: string;
  /** Element whose hover wakes the scene; defaults to the canvas itself. */
  within?: string;
}

/** A live 3D window that takes the shape of whatever contains it. */
export default function Surface({ scene, zoom = 1, className = "", within }: SurfaceProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const entry: SurfaceEntry = {
      canvas: el, scene, zoom, visible: false, hovered: false, width: 0, height: 0, drawn: false,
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
    area.addEventListener("pointerenter", on);
    area.addEventListener("pointerleave", off);
    area.addEventListener("focusin", on);
    area.addEventListener("focusout", off);
    return () => {
      surfaces.delete(entry);
      size.disconnect();
      sight.disconnect();
      area.removeEventListener("pointerenter", on);
      area.removeEventListener("pointerleave", off);
      area.removeEventListener("focusin", on);
      area.removeEventListener("focusout", off);
    };
  }, [scene, zoom, within]);

  return <canvas ref={canvas} className={`surface ${className}`} data-drawn={drawn} aria-hidden="true" />;
}
