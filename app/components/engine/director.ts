import { Color, type Texture, type WebGLRenderer } from "three";
import { clamp, damp, type View, type WorldFactory, type WorldInstance } from "./kit";
import { getSite, live, pointer, setSite, surfaces, type SceneId, type SurfaceEntry } from "./store";

/** Each scene is its own chunk, fetched when something first asks for it. */
const factories: Record<SceneId, () => Promise<{ default: WorldFactory }>> = {
  atelier: () => import("../worlds/atelier"),
  honey: () => import("../worlds/honey"),
  ribbon: () => import("../worlds/ribbon"),
  murmur: () => import("../worlds/murmur"),
  bloom: () => import("../worlds/bloom"),
  pavilion: () => import("../worlds/pavilion"),
  alphabet: () => import("../worlds/alphabet"),
  hollow: () => import("../worlds/hollow"),
  parts: () => import("../worlds/parts"),
  mark: () => import("../worlds/mark"),
};

interface Loaded {
  instance?: WorldInstance;
  t: number;
  stamp: number;
}

const createView = (): View => ({
  dt: 0, t: 0, px: 0, py: 0, near: 0, energy: 0, burst: 0, presses: 0, exit: 0, amount: 0.5,
  aspect: 1, x: 0, y: 0, zoom: 1, pixels: 1,
  colors: {
    ground: new Color(), ink: new Color(), paper: new Color(), a: new Color(), b: new Color(), c: new Color(),
  },
});

/** A pose worth looking at, for visitors who prefer things to stay still. */
const STILL_TIME = 7.4;
const target = new Color();

/**
 * Draws every 3D window on the page with a single, hidden WebGL canvas. Each
 * window is rendered into a corner of it and copied to its own 2D canvas, so
 * windows can be any shape and scroll exactly with the page.
 */
export class Director {
  private loaded = new Map<SceneId, Loaded>();
  private views = new WeakMap<SurfaceEntry, { view: View; seen: number; painted: boolean }>();
  private tick = 0;

  constructor(private gl: WebGLRenderer, private environment: Texture) {
    gl.autoClear = false;
  }

  /** Fetches and compiles a scene; returns it once it can be drawn. */
  private scene(id: SceneId): Loaded & { instance?: WorldInstance } {
    const existing = this.loaded.get(id);
    if (existing) return existing;
    const entry: Loaded = { t: id.length * 1.7, stamp: -1 };
    this.loaded.set(id, entry);
    factories[id]()
      .then(async ({ default: create }) => {
        const instance = create();
        instance.scene.environment = this.environment;
        instance.camera.updateMatrixWorld();
        await instance.ready;
        await this.gl.compileAsync(instance.scene, instance.camera);
        entry.instance = instance;
        live.dirty = 3;
      })
      .catch((error) => console.error(`Scene "${id}" could not start`, error));
    return entry;
  }

  private viewFor(surface: SurfaceEntry) {
    let record = this.views.get(surface);
    if (!record) {
      record = { view: createView(), seen: pointer.pressed, painted: false };
      this.views.set(surface, record);
    }
    return record;
  }

  private draw(surface: SurfaceEntry, dt: number, width: number, height: number) {
    const entry = this.scene(surface.scene);
    const { instance } = entry;
    if (!instance) return;
    const { canvas, hovered, tuned, palette } = surface;
    const { motion } = getSite();
    const box = canvas.getBoundingClientRect();
    // Windows can be mid-transform; the drawing itself keeps its layout size.
    const scale = Math.min(1, width / surface.width, height / surface.height);
    const w = surface.width * scale;
    const h = surface.height * scale;
    const record = this.viewFor(surface);
    const { view } = record;

    // One clock per scene, however many windows show it this frame.
    if (entry.stamp !== this.tick) {
      entry.stamp = this.tick;
      entry.t += motion ? dt * (tuned ? 0.15 + live.energy * 1.7 : 1) : 0;
    }
    view.t = motion ? entry.t : STILL_TIME;
    // With motion off, springs jump straight to where they were heading.
    view.dt = motion ? dt : 10;

    const present = motion && pointer.active && hovered;
    const tx = present ? clamp(((pointer.x - box.left) / box.width) * 2 - 1, -1, 1) : 0;
    const ty = present ? clamp(1 - ((pointer.y - box.top) / box.height) * 2, -1, 1) : 0;
    view.px = damp(view.px, tx, 5, view.dt);
    view.py = damp(view.py, ty, 5, view.dt);
    view.near = damp(view.near, present ? 1 : 0, 4, view.dt);
    view.energy = damp(view.energy, hovered && motion ? 1 : 0, 3.5, view.dt);
    view.burst = damp(view.burst, 0, 1.9, view.dt);
    if (pointer.pressed !== record.seen) {
      record.seen = pointer.pressed;
      if (present) {
        view.burst = 1;
        view.presses++;
      }
    }
    view.exit = surface.scene === "atelier" && motion ? live.heroExit : 0;
    view.amount = tuned ? live.amount : 0.5;
    view.aspect = w / h;
    view.zoom = surface.zoom;
    view.pixels = h * this.gl.getPixelRatio();

    const trio = [palette.a, palette.b, palette.c];
    const shift = tuned ? live.shuffle : 0;
    const k = record.painted ? 1 - Math.exp(-5 * view.dt) : 1;
    record.painted = true;
    view.colors.ground.lerp(target.set(palette.ground), k);
    view.colors.ink.lerp(target.set(palette.ink), k);
    view.colors.paper.lerp(target.set(palette.paper), k);
    view.colors.a.lerp(target.set(trio[shift % 3]), k);
    view.colors.b.lerp(target.set(trio[(shift + 1) % 3]), k);
    view.colors.c.lerp(target.set(trio[(shift + 2) % 3]), k);

    instance.update(view);
    const { camera, scene } = instance;
    camera.zoom = view.zoom * Math.min(1, view.aspect / (instance.fit ?? 1));
    camera.aspect = view.aspect;
    camera.updateProjectionMatrix();

    this.gl.setViewport(0, 0, w, h);
    this.gl.setScissor(0, 0, w, h);
    this.gl.setScissorTest(true);
    this.gl.setClearColor(0x000000, 0);
    this.gl.clear();
    this.gl.render(scene, camera);

    const ratio = this.gl.getPixelRatio();
    const pw = Math.round(w * ratio);
    const ph = Math.round(h * ratio);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const context = canvas.getContext("2d");
    if (!context) return;
    const buffer = this.gl.domElement;
    context.clearRect(0, 0, pw, ph);
    context.drawImage(buffer, 0, buffer.height - ph, pw, ph, 0, 0, pw, ph);
    if (!surface.drawn) {
      surface.drawn = true;
      surface.onDrawn();
      if (getSite().status === "loading") setSite({ status: "ready" });
    }
  }

  frame(delta: number, width: number, height: number) {
    this.tick++;
    const { motion } = getSite();
    if (!motion) {
      if (live.dirty <= 0) return;
      live.dirty--;
    }
    const dt = Math.min(delta, 1 / 20);
    const shown = [...surfaces].filter((s) => s.visible && s.width > 0);
    shown.forEach((surface, i) => {
      // Two windows at once share the budget; whatever is hovered gets full rate.
      const every = shown.length > 1 ? 2 : 1;
      if (motion && surface.drawn && !surface.hovered && this.tick % every !== i % every) return;
      this.draw(surface, dt, width, height);
    });
  }
}
