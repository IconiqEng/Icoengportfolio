"use client";

import { useEffect } from "react";
import { useSite } from "./engine/useSite";

/** Twice the usual tab size, so it stays sharp on dense screens. */
const SIZE = 32;
const FRAME_MS = 70;
const FRAMES = 20;
const FIRST_MOVE_MS = 1500;
const REST_MS = 7000;

const TILE = "#5a2833";

/**
 * The mark on a 16 pixel grid, matching the smallest size in favicon.ico.
 * Each piece leaves through its own edge of the tile and comes back.
 */
const pieces = [
  { d: "M2 7V2Q5 2.2 5 5V7Z", fill: "#e98270", x: 0, y: -8, from: 0 },
  { d: "M5 9V14Q2 13.8 2 11V9Z", fill: "#a8c9d8", x: 0, y: 8, from: 0.08 },
  { d: "M6 7V4Q6 2 8 2H14L12.7 5H9V6H12V7Z", fill: "#f4d878", x: 11, y: 0, from: 0.24 },
  { d: "M6 9H12V10H9V11H12.7L14 14H8Q6 14 6 12Z", fill: "#f4d878", x: 11, y: 0, from: 0.34 },
];
const MOVE = 0.66;

/** 0 at rest, 1 when the piece is out of sight. Lands slightly past its place, then settles. */
function away(t: number) {
  if (t <= 0 || t >= 1) return 0;
  if (t < 0.36) return (t / 0.36) ** 2;
  if (t < 0.46) return 1;
  const back = (t - 0.46) / 0.54 - 1;
  return 1 - (1 + 2.4 * back ** 3 + 1.4 * back ** 2);
}

/** Draws every frame once. The first is the mark at rest. */
function drawFrames() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  const shapes = pieces.map((piece) => new Path2D(piece.d));
  const scale = SIZE / 16;

  return Array.from({ length: FRAMES }, (_, frame) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, 16, 16);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, 16, 16, 4);
    ctx.clip();
    ctx.fillStyle = TILE;
    ctx.fillRect(0, 0, 16, 16);
    pieces.forEach((piece, i) => {
      const k = away((frame / FRAMES - piece.from) / MOVE);
      ctx.setTransform(scale, 0, 0, scale, piece.x * k * scale, piece.y * k * scale);
      ctx.fillStyle = piece.fill;
      ctx.fill(shapes[i]);
    });
    ctx.restore();
    return canvas.toDataURL("image/png");
  });
}

/**
 * Takes the tab icon apart and puts it back together every few seconds.
 * Browsers don't play animated icon files reliably, so the frames are swapped
 * here. Without this, or with motion off, the icon files in `app/` are used.
 */
export default function FaviconMotion() {
  const motion = useSite("motion");

  useEffect(() => {
    if (!motion) return;
    // The tags belong to Next, so each one gets back exactly the address it had.
    const originals = new Map<Element, string>();
    let frames: string[] = [];
    let timer = 0;

    const collect = () => {
      document.querySelectorAll('link[rel="icon"]').forEach((link) => {
        if (!originals.has(link)) originals.set(link, link.getAttribute("href") ?? "");
      });
    };
    const show = (href: string) => originals.forEach((_, link) => link.setAttribute("href", href));
    const play = (frame: number) => {
      if (!frames.length) frames = drawFrames();
      if (!frames.length) return;
      if (frame === 1) collect();
      show(frames[frame % FRAMES]);
      timer = window.setTimeout(play, frame < FRAMES ? FRAME_MS : REST_MS, frame < FRAMES ? frame + 1 : 1);
    };
    // Browsers slow timers down in background tabs, which would leave the mark in pieces.
    const follow = () => {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(play, FIRST_MOVE_MS, 1);
      else if (frames.length) show(frames[0]);
    };

    follow();
    document.addEventListener("visibilitychange", follow);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", follow);
      originals.forEach((href, link) => link.setAttribute("href", href));
    };
  }, [motion]);

  return null;
}
