import { getWorld, paletteVars, type WorldId } from "../../lib/worlds";
import { gsap } from "../../lib/gsap";
import { getSite, live, redraw, setSite, stageVisible } from "./store";

const byId = (id: string) => document.getElementById(id) as HTMLElement | null;

/** Which opening of the page the full-screen object is composed for. */
let place: "hero" | "footer" = "hero";

const isWide = () => window.innerWidth >= 1024;

/** Puts the object where the current opening wants it. */
export function settle(next: "hero" | "footer" = place) {
  place = next;
  if (getSite().visiting) return;
  const { hero } = getWorld(getSite().world);
  const spot = isWide() ? hero.wide : hero.tall;
  Object.assign(live.frame, place === "hero" ? spot : { x: 0, y: isWide() ? 0.3 : 0.34, zoom: 0.62 });
  redraw();
}

const setStageColor = (id: WorldId) => {
  const { ground } = getWorld(id).palette;
  byId("stage")!.style.backgroundColor = ground;
  // The strip reserved for the scrollbar shows the root colour.
  document.documentElement.style.backgroundColor = getSite().visiting || id !== getSite().world ? ground : "";
};

/** Dresses the page: CSS variables on the root, which crossfade by themselves. */
function dress(id: WorldId) {
  const { palette } = getWorld(id);
  const root = document.documentElement;
  for (const [name, value] of Object.entries(paletteVars(palette))) root.style.setProperty(name, value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette.ground);
}

/**
 * Changes what the stage shows. The outgoing world is frozen on a canvas on
 * top, and a circle opens in it from the point that was pressed.
 */
function reveal(next: WorldId, at: { x: number; y: number } | undefined, change: () => void) {
  const still = byId("stage-still") as HTMLCanvasElement | null;
  const from = getSite().visiting ?? getSite().world;
  const { motion, status } = getSite();
  if (!still || !motion || status !== "ready" || !stageVisible() || from === next) {
    live.capture = null;
    change();
    setStageColor(next);
    settle();
    return;
  }
  live.capture = (frame) => {
    still.width = frame.width;
    still.height = frame.height;
    const context = still.getContext("2d");
    if (!context) return;
    context.fillStyle = getWorld(from).palette.ground;
    context.fillRect(0, 0, still.width, still.height);
    context.drawImage(frame, 0, 0);
    const x = at?.x ?? window.innerWidth / 2;
    const y = at?.y ?? window.innerHeight / 2;
    still.style.setProperty("--x", `${x}px`);
    still.style.setProperty("--y", `${y}px`);
    still.style.visibility = "visible";
    setStageColor(next);
    settle();
    gsap.killTweensOf(still);
    gsap.fromTo(
      still,
      { "--hole": "0px" },
      {
        "--hole": `${Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)))}px`,
        duration: 1.15,
        ease: "power3.inOut",
        onComplete: () => {
          still.style.visibility = "hidden";
        },
      },
    );
  };
  change();
}

/** Makes the whole site wear a world. */
export function wear(id: WorldId, at?: { x: number; y: number }) {
  if (id === getSite().world) return;
  reveal(id, at, () => setSite({ world: id }));
  dress(id);
}

/** Moves to another world while already inside one. */
export function visit(id: WorldId, at?: { x: number; y: number }) {
  if (id === getSite().visiting) return;
  live.shuffle = 0;
  reveal(id, at, () => setSite({ visiting: id }));
}

const inside = () => ({ x: 0, y: isWide() ? 0.06 : 0.1, zoom: isWide() ? 0.84 : 0.88 });
const seconds = (s: number) => (getSite().motion ? s : 0);

/** The rectangle of a gallery window, as a clip-path and as a composition. */
function measure(portal: HTMLElement) {
  const box = portal.getBoundingClientRect();
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const round = Math.min(box.width, box.height) / 2;
  return {
    clip: `inset(${box.top}px ${w - box.right}px ${h - box.bottom}px ${box.left}px round ${round}px)`,
    frame: { x: ((box.left + box.width / 2) / w) * 2 - 1, y: 1 - ((box.top + box.height / 2) / h) * 2, zoom: box.height / h },
  };
}

/** Grows a gallery window until it fills the screen. */
export function enter(id: WorldId, portal: HTMLElement) {
  const stage = byId("stage");
  if (!stage) return;
  const { clip, frame } = measure(portal);
  live.amount = 0.5;
  live.energy = 0.5;
  live.shuffle = 0;
  gsap.killTweensOf([stage, live.frame]);
  Object.assign(live.frame, frame);
  setStageColor(id);
  stage.classList.add("stage-front");
  setSite({ visiting: id });
  gsap.fromTo(
    stage,
    { clipPath: clip },
    { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: seconds(1.15), ease: "expo.inOut", onUpdate: redraw },
  );
  gsap.to(live.frame, { ...inside(), duration: seconds(1.15), ease: "expo.inOut" });
}

/** Shrinks back into the gallery, or away if that window is off screen. */
export function leave(portal: HTMLElement | null, done: () => void) {
  const stage = byId("stage");
  const finish = () => {
    gsap.set(stage, { clearProps: "clipPath" });
    stage?.classList.remove("stage-front");
    setSite({ visiting: null });
    setStageColor(getSite().world);
    settle();
    done();
  };
  if (!stage || !portal) return finish();
  const { clip, frame } = measure(portal);
  gsap.killTweensOf([stage, live.frame]);
  gsap.to(live.frame, { ...frame, duration: seconds(0.95), ease: "expo.inOut" });
  gsap.to(stage, { clipPath: clip, duration: seconds(0.95), ease: "expo.inOut", onUpdate: redraw, onComplete: finish });
}
