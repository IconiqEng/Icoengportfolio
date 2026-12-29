import { useSyncExternalStore } from "react";
import { getSite, subscribeSite } from "./store";

const initial = getSite();

/** Reads one field of the shared site state. */
export function useSite<K extends keyof typeof initial>(key: K): (typeof initial)[K] {
  return useSyncExternalStore(
    subscribeSite,
    () => getSite()[key],
    () => initial[key],
  );
}
