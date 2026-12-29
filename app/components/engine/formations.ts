import { Shape } from "three";
import { markPieces, type MarkPiece } from "./markShapes";

/**
 * Every shape the parts can take. All formations use the same 384 parts, so the
 * swarm is always one instanced draw call and any formation can become any other.
 */
export const PART_COUNT = 384;

export type FormationId =
  | "website"
  | "fullstack"
  | "ecommerce"
  | "webapp"
  | "design"
  | "business"
  | "performance"
  | "support"
  | "scatter"
  | "plan"
  | "layout"
  | "build"
  | "test"
  | "launch";

export interface Formation {
  /** xyz per part */
  position: Float32Array;
  /** xyz per part */
  scale: Float32Array;
  /** euler xyz per part */
  rotation: Float32Array;
  /** 0..1 accent colour per part */
  glow: Float32Array;
}

/** The angle each formation reads best from. */
export const VIEW: Record<FormationId, [number, number, number]> = {
  website: [0.08, -0.45, 0],
  fullstack: [0.42, 0.6, 0],
  ecommerce: [0.14, -0.5, 0],
  webapp: [0.42, -0.62, 0],
  design: [0.05, -0.42, 0],
  business: [0.46, 0.7, 0],
  performance: [0.1, -0.5, 0],
  support: [0.12, -0.42, 0],
  scatter: [0, 0, 0],
  plan: [-0.75, 0, 0.4],
  layout: [-0.6, 0, 0.3],
  build: [-0.7, 0, 0.45],
  test: [0.05, 0.42, 0],
  launch: [0, 0.32, 0],
};

type Vec3 = [number, number, number];

/** Deterministic noise so formations are identical on every load. */
const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

class Builder {
  private i = 0;
  readonly out: Formation = {
    position: new Float32Array(PART_COUNT * 3),
    scale: new Float32Array(PART_COUNT * 3),
    rotation: new Float32Array(PART_COUNT * 3),
    glow: new Float32Array(PART_COUNT),
  };

  add(p: Vec3, s: Vec3, glow = 0, r: Vec3 = [0, 0, 0]) {
    if (this.i >= PART_COUNT) return;
    this.out.position.set(p, this.i * 3);
    this.out.scale.set(s, this.i * 3);
    this.out.rotation.set(r, this.i * 3);
    this.out.glow[this.i] = glow;
    this.i++;
  }

  /** Parks unused parts as fine dust around the object. */
  finish(radius = 2.6): Formation {
    while (this.i < PART_COUNT) {
      const n = this.i;
      const a = rand(n) * Math.PI * 2;
      const r = radius * (0.85 + rand(n + 50) * 0.7);
      const s = 0.02 + rand(n + 90) * 0.03;
      this.add(
        [Math.cos(a) * r, (rand(n + 20) - 0.5) * 4, Math.sin(a) * r],
        [s, s, s],
        rand(n + 70) > 0.7 ? 0.8 : 0,
      );
    }
    return this.out;
  }
}

const COLS = 24;
const ROWS = 16;

/** Calls back for each cell of the 24 x 16 page grid, top-left first. */
function pageGrid(cb: (col: number, row: number, x: number, y: number) => void) {
  const pitch = 0.17;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      cb(col, row, (col - (COLS - 1) / 2) * pitch, ((ROWS - 1) / 2 - row) * pitch);
    }
  }
}

/** Which block of a web page a grid cell belongs to: [relief height, glow]. */
function pageBlock(col: number, row: number): [number, number] {
  if (row === 0) return [col < 3 ? 0.5 : 0.28, col < 3 ? 1 : 0]; // browser bar
  if (row === 1) return [0, 0];
  if (row <= 8) {
    if (col >= 13 && col <= 22) return [1, 0]; // hero image
    if (row >= 3 && row <= 4 && col >= 1 && col <= 10) return [0.6, 0]; // headline
    if (row === 6 && col >= 1 && col <= 8) return [0.3, 0]; // copy
    if (row === 8 && col >= 1 && col <= 4) return [0.7, 1]; // button
    return [0, 0];
  }
  if (row === 9 || row === 15) return [0, 0];
  const inCard = col % 8 >= 1 && col % 8 <= 6;
  return inCard ? [row === 10 ? 0.75 : 0.45, 0] : [0, 0];
}

function pageFormation(depth: number, base: number): Formation {
  const b = new Builder();
  pageGrid((col, row, x, y) => {
    const [h, g] = pageBlock(col, row);
    const d = base + h * depth;
    b.add([x, y, d / 2], h ? [0.16, 0.16, d] : [0.05, 0.05, 0.03], g);
  });
  return b.finish();
}

function markShape(piece: MarkPiece): Shape {
  const shape = new Shape();
  for (const c of piece.path) {
    if (c[0] === "Q") shape.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    else if (c[0] === "M") shape.moveTo(c[1], c[2]);
    else shape.lineTo(c[1], c[2]);
  }
  shape.closePath();
  return shape;
}

export const getMarkShapes = () =>
  markPieces.map((piece) => ({ ...piece, shape: markShape(piece) }));

export function insidePolygon(x: number, y: number, pts: { x: number; y: number }[]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x)
      inside = !inside;
  }
  return inside;
}

const builders: Record<FormationId, () => Formation> = {
  /** A web page in relief. */
  website: () => pageFormation(0.5, 0.1),

  /** Three stacked layers: interface, logic, data. */
  fullstack() {
    const b = new Builder();
    for (let layer = 0; layer < 3; layer++) {
      for (let i = 0; i < 128; i++) {
        const col = i % 16;
        const row = Math.floor(i / 16);
        const x = (col - 7.5) * 0.21;
        const z = (row - 3.5) * 0.28;
        const y = (1 - layer) * 1.15;
        let h = 0.1;
        let g = 0;
        if (layer === 0) h = col < 5 ? 0.34 : row < 3 ? 0.22 : 0.1;
        if (layer === 1) {
          h = (col + row) % 2 ? 0.1 : 0.26;
          g = (col * 7 + row * 3) % 17 === 0 ? 1 : 0;
        }
        if (layer === 2) h = 0.4;
        if (layer === 0 && col === 10 && row === 5) g = 1;
        b.add([x, y + h / 2, z], [0.19, h, 0.25], g);
      }
    }
    return b.finish();
  },

  /** A shopping bag with items leaving it. */
  ecommerce() {
    const b = new Builder();
    const c = 0.22;
    for (const side of [1, -1])
      for (let row = 0; row < 11; row++)
        for (let col = 0; col < 12; col++)
          b.add(
            [(col - 5.5) * c, (row - 5) * c - 0.55, side * 0.5],
            [0.2, 0.2, 0.08],
            side === 1 && row === 5 && col > 3 && col < 8 ? 1 : 0,
          );
    for (const side of [1, -1])
      for (let row = 0; row < 11; row++)
        for (let d = 0; d < 3; d++)
          b.add([side * 6 * c, (row - 5) * c - 0.55, (d - 1) * 0.3], [0.08, 0.2, 0.27]);
    for (const side of [1, -1])
      for (let i = 0; i < 24; i++) {
        const a = (i / 23) * Math.PI;
        b.add(
          [Math.cos(a) * 0.72, 0.62 + Math.sin(a) * 0.85, side * 0.5],
          [0.07, 0.13, 0.07],
          0,
          [0, 0, a],
        );
      }
    const items: Vec3[] = [
      [-0.5, 1.1, 0], [0.3, 1.35, 0.1], [0.75, 1.9, -0.1],
      [-0.2, 2.05, 0.05], [0.25, 2.5, 0], [-0.6, 2.6, -0.1],
    ];
    items.forEach((p, i) => {
      const s = 0.34 - i * 0.035;
      b.add(p, [s, s, s], i % 2 ? 1 : 0, [0.3 * i, 0.5 * i, 0.2]);
    });
    return b.finish();
  },

  /** A modular block with one module being plugged in. */
  webapp() {
    const b = new Builder();
    for (let x = 0; x < 7; x++)
      for (let y = 0; y < 7; y++)
        for (let z = 0; z < 7; z++) {
          const plugIn = x > 3 && y > 3 && z > 3;
          const o = plugIn ? 0.62 : 0;
          b.add(
            [(x - 3) * 0.38 + o, (y - 3) * 0.38 + o, (z - 3) * 0.38 + o],
            [0.33, 0.33, 0.33],
            plugIn ? 0.85 : 0,
          );
        }
    return b.finish(2.9);
  },

  /** A bezier curve with its handles: the designer's pen tool. */
  design() {
    const b = new Builder();
    const p0 = [-2.1, -1.1], p1 = [-0.9, 2.5], p2 = [0.9, -2.5], p3 = [2.1, 1.1];
    const n = 270;
    for (let i = 0; i < n; i++) {
      const strand = i % 3;
      const t = Math.floor(i / 3) / (n / 3 - 1);
      const u = 1 - t;
      const at = (k: 0 | 1) =>
        u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
      const d = (k: 0 | 1) =>
        3 * u * u * (p1[k] - p0[k]) + 6 * u * t * (p2[k] - p1[k]) + 3 * t * t * (p3[k] - p2[k]);
      b.add([at(0), at(1), (strand - 1) * 0.3], [0.09, 0.09, 0.26], 0, [
        0, 0, Math.atan2(d(1), d(0)),
      ]);
    }
    for (const [a, h] of [[p0, p1], [p3, p2]]) {
      const ang = Math.atan2(h[1] - a[1], h[0] - a[0]);
      for (let i = 1; i < 36; i++) {
        const t = i / 36;
        b.add(
          [a[0] + (h[0] - a[0]) * t, a[1] + (h[1] - a[1]) * t, 0],
          [0.05, 0.025, 0.025], 0.7, [0, 0, ang],
        );
      }
      b.add([a[0], a[1], 0], [0.34, 0.34, 0.95], 1);
      b.add([h[0], h[1], 0], [0.22, 0.22, 0.22], 1, [0, 0, Math.PI / 4]);
    }
    return b.finish();
  },

  /** A city block with one lit address. */
  business() {
    const b = new Builder();
    for (let x = 0; x < 14; x++)
      for (let z = 0; z < 14; z++) {
        const street = x % 5 === 4 || z % 5 === 4;
        const d = Math.hypot(x - 6.5, z - 6.5) / 9;
        const lit = x >= 5 && x <= 7 && z >= 5 && z <= 7;
        const h = street ? 0.05 : lit ? 2.7 : 0.25 + rand(x * 31 + z * 17) * 1.5 * (1 - d);
        b.add(
          [(x - 6.5) * 0.24, h / 2 - 1.2, (z - 6.5) * 0.24],
          [0.21, h, 0.21],
          lit ? 0.75 : 0,
        );
      }
    return b.finish(2.4);
  },

  /** A gauge reading near its limit. */
  performance() {
    const b = new Builder();
    const sweep = Math.PI * 1.5;
    for (let i = 0; i < 70; i++) {
      const t = i / 69;
      const a = Math.PI * 1.25 - t * sweep;
      for (let k = 0; k < 4; k++) {
        const r = 1.45 + k * 0.17;
        b.add(
          [Math.cos(a) * r, Math.sin(a) * r, 0],
          [0.15, 0.055, 0.1 + t * 0.55],
          t < 0.86 ? 0.15 + t * 0.85 : 0,
          [0, 0, a],
        );
      }
    }
    const needle = Math.PI * 1.25 - 0.86 * sweep;
    for (let i = 0; i < 26; i++) {
      const r = i * 0.05;
      b.add(
        [Math.cos(needle) * r, Math.sin(needle) * r, 0.32],
        [0.055, 0.12 * (1 - i / 32), 0.06], 0, [0, 0, needle],
      );
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      b.add([Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.2], [0.09, 0.07, 0.3], 0, [0, 0, a]);
    }
    return b.finish();
  },

  /** Two meshed gears. */
  support() {
    const b = new Builder();
    const gear = (cx: number, cy: number, r: number, teeth: number, phase: number, g: number) => {
      const seg = teeth * 4;
      for (let ringIdx = 0; ringIdx < 2; ringIdx++)
        for (let i = 0; i < seg; i++) {
          const a = (i / seg) * Math.PI * 2 + phase;
          const rr = r - 0.12 - ringIdx * 0.2;
          b.add([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 0], [0.19, (Math.PI * 2 * rr) / seg - 0.015, 0.5], 0, [0, 0, a]);
        }
      for (let i = 0; i < teeth; i++) {
        const a = (i / teeth) * Math.PI * 2 + phase;
        for (const z of [-0.13, 0.13])
          b.add([cx + Math.cos(a) * (r + 0.1), cy + Math.sin(a) * (r + 0.1), z], [0.22, 0.24, 0.24], g, [0, 0, a]);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        b.add([cx + Math.cos(a) * 0.22, cy + Math.sin(a) * 0.22, 0], [0.12, 0.1, 0.6], 1, [0, 0, a]);
      }
    };
    gear(-0.65, -0.35, 1.25, 16, 0, 0);
    gear(1.32, 1.02, 0.86, 11, 0.32, 0.8);
    return b.finish(2.9);
  },

  /** Discovery: raw, unsorted. */
  scatter() {
    const b = new Builder();
    for (let i = 0; i < PART_COUNT; i++) {
      const a = rand(i) * Math.PI * 2;
      const c = rand(i + 11) * 2 - 1;
      const r = 0.6 + Math.cbrt(rand(i + 23)) * 1.5;
      const q = Math.sqrt(1 - c * c);
      const s = 0.06 + rand(i + 31) * 0.14;
      b.add(
        [Math.cos(a) * q * r, c * r, Math.sin(a) * q * r],
        [s, s, s * (1 + rand(i + 41) * 1.5)],
        rand(i + 53) > 0.92 ? 1 : 0,
        [rand(i + 61) * 6, rand(i + 67) * 6, rand(i + 71) * 6],
      );
    }
    return b.finish();
  },

  /** Planning: every part on the grid, nothing decided yet. */
  plan() {
    const b = new Builder();
    pageGrid((col, row, x, y) => {
      const edge = col === 0 || row === 0 || col === COLS - 1 || row === ROWS - 1;
      b.add([x, y, 0], edge ? [0.13, 0.13, 0.05] : [0.06, 0.06, 0.05], edge ? 0.8 : 0);
    });
    return b.finish();
  },

  /** Design: the page composition, still flat. */
  layout: () => pageFormation(0.05, 0.04),

  /** Development: the page gains structure and height. */
  build: () => pageFormation(1.25, 0.12),

  /** Testing: same structure, swept by a scan line (animated in Parts). */
  test: () => pageFormation(0.5, 0.1),

  /** Deployment: the parts become the mark. */
  launch() {
    const b = new Builder();
    const polygons = getMarkShapes().map((p) => p.shape.getPoints(10));
    // Find the finest grid whose cells still fit the part budget.
    let cell = 0.09;
    let cells: [number, number][] = [];
    do {
      cells = [];
      cell += 0.002;
      for (let y = -1.8; y <= 1.8; y += cell)
        for (let x = -1.4; x <= 1.4; x += cell)
          if (polygons.some((p) => insidePolygon(x, y, p))) cells.push([x, y]);
    } while (cells.length > PART_COUNT);
    for (const [x, y] of cells)
      b.add([x, y, 0], [cell * 0.9, cell * 0.9, 0.42], Math.max(0, Math.min(1, (-0.9 - y) * 1.3)));
    return b.finish();
  },
};

const cache = new Map<FormationId, Formation>();

export function getFormation(id: FormationId): Formation {
  let formation = cache.get(id);
  if (!formation) {
    formation = builders[id]();
    cache.set(id, formation);
  }
  return formation;
}
