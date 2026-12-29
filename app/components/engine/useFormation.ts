import { useEffect, type RefObject } from "react";
import type { FormationId } from "./formations";
import { live, redraw } from "./store";

/** Tells the blocks what to build while this section is on screen. */
export function useFormation(section: RefObject<HTMLElement | null>, formation: FormationId) {
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      live.formation = formation;
      redraw();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [section, formation]);
}
