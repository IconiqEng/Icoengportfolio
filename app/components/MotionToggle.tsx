"use client";

import { useEffect } from "react";
import { setSite } from "./engine/store";
import { useSite } from "./engine/useSite";

/** Pauses and resumes the 3D. Starts paused for visitors who asked for less motion. */
export default function MotionToggle({ className = "" }: { className?: string }) {
  const motion = useSite("motion");
  return (
    <button type="button" className={`needs-stage ${className}`} onClick={() => setSite({ motion: !motion })}>
      {motion ? "Pause the 3D" : "Play the 3D"}
    </button>
  );
}

export function MotionPreference() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setSite({ motion: !query.matches });
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);
  return null;
}
