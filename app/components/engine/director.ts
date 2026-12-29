import { Color, type Texture, type WebGLRenderer } from "three";
import { getWorld, type WorldId } from "../../lib/worlds";
import { damp, type View, type WorldFactory, type WorldInstance } from "./kit";
import { getSite, live, pointer, stageVisible, surfaces, type SceneId, type SurfaceEntry } from "./store";

/** Each world is its own chunk, fetched when something first asks for it. */
const factories: Record<SceneId, () => Promise<{ default: WorldFactory }>> = {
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
  ready: boolean;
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

/**
 * Draws every 3D window on the page with a single WebGL context. Small windows
 * are rendered into a corner of the buffer and copied to their own 2D canvas,
 * so they can be any shape and scroll exactly with the page. The full-screen
 * stage is drawn last and stays in the WebGL canvas itself.
 */
export class Director {
  private loaded = new Map<SceneId, Loaded>();
  private views = new WeakMap<object, View>();
  private seen = new WeakMap<View, number>();
  private stageKey = {};
  private stageScene: WorldId | null = null;
  private tick = 0;
  environment: Texture | null = null;

  constructor(private gl: WebGLRenderer) {
    gl.autoClear = false;
  }

  /** Fetches and compiles a scene ahead of time. */
  ensure(id: SceneId): Loaded {
    const existing = this.loaded.get(id);
    if (existing) return existing;
    const entry: Loaded = { ready: false, t: id.length * 1.7, stamp: -1 };
    this.loaded.set(id, entry);
    factories[id]()
      .then(async ({ default: create }) => {
        const instance = create();
        instance.scene.environment = this.environment;
        instance.camera.updateMatrixWorld();
        await this.gl.compileAsync(instance.scene, instance.camera);
        entry.instance = instance;
        entry.ready = true;
        live.dirty = 3;
      })
      .catch((error) => console.error(`World "${id}" could not start`, error));
    return entry;
  }

  isReady(id: SceneId) {
    return this.loaded.get(id)?.ready ?? false;
  }

  private viewFor(key: object) {
    let view = this.views.get(key);
    if (!view) {
      view = createView();
      this.views.set(key, view);
      this.seen.set(view, pointer.pressed);
    }
    return view;
  }

  private draw(
    id: SceneId,
    view: View,
    box: { left: number; top: number; width: number; height: number },
    { hovered, dt, stage }: { hovered: boolean; dt: number; stage: boolean },
  ) {
    const entry = this.loaded.get(id);
    const instance = entry?.instance;
    if (!entry || !instance) return false;
    const { motion, world, visiting } = getSite();
    const tuned = stage && visiting !== null;

    // One clock per world, however many windows show it this frame.
    if (entry.stamp !== this.tick) {
      entry.stamp = this.tick;
      entry.t += motion ? dt * (tuned ? 0.15 + live.energy * 1.7 : 1) : 0;
    }
    view.t = motion ? entry.t : STILL_TIME;
    // With motion off, springs jump straight to where they were heading.
    view.dt = motion ? dt : 10;

    const present = motion && pointer.active && (stage || hovered);
    const tx = present ? ((pointer.x - box.left) / box.width) * 2 - 1 : 0;
    const ty = present ? 1 - ((pointer.y - box.top) / box.height) * 2 : 0;
    view.px = damp(view.px, tx, 5, view.dt);
    view.py = damp(view.py, ty, 5, view.dt);
    view.near = damp(view.near, present ? 1 : 0, 4, view.dt);
    view.energy = damp(view.energy, hovered && motion ? 1 : 0, 3.5, view.dt);
    view.burst = damp(view.burst, 0, 1.9, view.dt);
    const seen = this.seen.get(view) ?? 0;
    if (pointer.pressed !== seen) {
      this.seen.set(view, pointer.pressed);
      if (present) {
        view.burst = 1;
        view.presses++;
      }
    }
    view.exit = stage && !visiting ? live.heroExit : 0;
    view.amount = tuned ? live.amount : 0.5;
    view.aspect = box.width / box.height;
    view.pixels = box.height * this.gl.getPixelRatio();

    const palette = getWorld(id === "parts" || id === "mark" ? world : id).palette;
    const trio = [palette.a, palette.b, palette.c];
    const shift = tuned ? live.shuffle : 0;
    const k = view.colors.ground.r === 0 ? 1 : 1 - Math.exp(-5 * view.dt);
    view.colors.ground.lerp(target.set(palette.ground), k);
    view.colors.ink.lerp(target.set(palette.ink), k);
    view.colors.paper.lerp(target.set(palette.paper), k);
    view.colors.a.lerp(target.set(trio[shift % 3]), k);
    view.colors.b.lerp(target.set(trio[(shift + 1) % 3]), k);
    view.colors.c.lerp(target.set(trio[(shift + 2) % 3]), k);

    instance.update(view);
    const { camera, scene } = instance;
    camera.zoom = view.zoom * Math.min(1, view.aspect / (instance.fit ?? 1));
    const { width: w, height: h } = box;
    camera.setViewOffset(w, h, (-view.x * w) / 2, (view.y * h) / 2, w, h);

    this.gl.setViewport(0, 0, box.width, box.height);
    this.gl.setScissor(0, 0, box.width, box.height);
    this.gl.setScissorTest(true);
    this.gl.setClearColor(0x000000, 0);
    this.gl.clear();
    this.gl.render(scene, camera);
    return true;
  }

  private drawSurface(surface: SurfaceEntry, dt: number, width: number, height: number) {
    const { canvas } = surface;
    const box = canvas.getBoundingClientRect();
    // Windows can be mid-transform; the drawing itself keeps its layout size.
    const scale = Math.min(1, width / surface.width, height / surface.height);
    const w = surface.width * scale;
    const h = surface.height * scale;
    const view = this.viewFor(surface);
    view.x = 0;
    view.y = 0;
    view.zoom = surface.zoom;
    const bounds = { left: box.left, top: box.top, width: w, height: h };
    if (!this.draw(surface.scene, view, bounds, { hovered: surface.hovered, dt, stage: false })) return;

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
    }
  }

  frame(delta: number, width: number, height: number) {
    this.tick++;
    const { motion, world, visiting } = getSite();
    const dt = Math.min(delta, 1 / 20);
    if (!motion) {
      if (live.dirty <= 0) return;
      live.dirty--;
    }

    const shown = [...surfaces].filter((s) => s.visible && s.width > 0 && !visiting);
    shown.forEach((surface, i) => {
      if (!this.ensure(surface.scene).ready) return;
      // A crowded wall shares the budget; whatever is hovered always gets full rate.
      const every = shown.length > 4 ? 3 : shown.length > 2 ? 2 : 1;
      if (motion && surface.drawn && !surface.hovered && this.tick % every !== i % every) return;
      this.drawSurface(surface, dt, width, height);
    });

    if (!stageVisible()) return;
    const wanted = visiting ?? world;
    const ready = this.ensure(wanted).ready;
    const view = this.viewFor(this.stageKey);
    view.x = live.frame.x;
    view.y = live.frame.y;
    view.zoom = live.frame.zoom;
    const box = { left: 0, top: 0, width, height };
    const options = { hovered: visiting !== null, dt, stage: true };

    if (this.stageScene && ready && this.stageScene !== wanted && live.capture) {
      // Keep a still of the outgoing world so the new one can be revealed over it.
      this.draw(this.stageScene, view, box, { ...options, dt: 0 });
      live.capture(this.gl.domElement);
      live.capture = null;
      view.burst = 0;
    }
    if (ready) this.stageScene = wanted;
    if (this.stageScene) this.draw(this.stageScene, view, box, options);
  }
}

const target = new Color();
