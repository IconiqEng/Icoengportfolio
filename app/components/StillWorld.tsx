"use client";

import { useSite } from "./engine/useSite";
import Poster from "./Poster";

/** A picture of the current world, only for browsers that cannot draw it live. */
export default function StillWorld({ sizes }: { sizes: string }) {
  const world = useSite("world");
  return useSite("status") === "fallback" ? <Poster world={world} sizes={sizes} /> : null;
}
