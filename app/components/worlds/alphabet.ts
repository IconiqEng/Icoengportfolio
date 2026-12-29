import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, Mesh, MeshPhysicalMaterial, Path, Vector2 } from "three";
import { createShadowCatcher, createStudio, damp, type WorldFactory } from "../engine/kit";

/**
 * Letters are drawn as one or two pen strokes (x-height 1) and inflated into
 * tubes, so any letter can bend into any other.
 */
const line = (...p: number[]) => {
  const path = new Path().moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) path.lineTo(p[i], p[i + 1]);
  return path;
};
const ring = () => new Path().absarc(0.5, 0.5, 0.5, Math.PI / 2, Math.PI * 2.5, false);
const hump = (x: number) => line(x, 0, x, 0.6).absarc(x + 0.4, 0.6, 0.4, Math.PI, 0, true).lineTo(x + 0.8, 0);

const letters: Record<string, { width: number; strokes: () => [Path, Path] }> = {
  a: { width: 1, strokes: () => [ring(), line(1, 1, 1, 0)] },
  b: { width: 1, strokes: () => [ring(), line(0, 1.65, 0, 0)] },
  d: { width: 1, strokes: () => [ring(), line(1, 1.65, 1, 0)] },
  e: {
    width: 1,
    strokes: () => [new Path().absarc(0.5, 0.5, 0.5, 0, Math.PI * 1.76, false), line(0, 0.5, 1, 0.5)],
  },
  i: { width: 0, strokes: () => [line(0, 1, 0, 0), line(0, 1.52, 0, 1.55)] },
  l: { width: 0, strokes: () => [line(0, 1.65, 0, 0), line(0, 1.65, 0, 0)] },
  m: { width: 1.6, strokes: () => [hump(0), hump(0.8)] },
  o: { width: 1, strokes: () => [ring(), ring()] },
  p: { width: 1, strokes: () => [ring(), line(0, 1, 0, -0.65)] },
  v: {
    width: 1,
    strokes: () => [line(0, 1, 0.42, 0.12).quadraticCurveTo(0.5, 0, 0.58, 0.12).lineTo(1, 1), line(0.58, 0.12, 1, 1)],
  },
  y: { width: 1, strokes: () => [line(0, 1, 0.48, 0), line(1, 1, 0.22, -0.65)] },
};

const words = ["play", "bold", "move", "idea"];
const GAP = 0.68;
const STROKES = 8;
const SPINE = 44;
const CAP = 5;
const RINGS = SPINE + CAP * 2;
const SIDES = 16;

/** Spine points for a whole word: STROKES x SPINE x (x, y). */
function setWord(word: string) {
  const glyphs = [...word].map((l) => letters[l]);
  const width = glyphs.reduce((sum, g) => sum + g.width, 0) + GAP * (glyphs.length - 1);
  const scale = 1.16;
  const out = new Float32Array(STROKES * SPINE * 2);
  let x = -width / 2;
  glyphs.forEach((g, i) => {
    g.strokes().forEach((path, s) => {
      const points = path.getSpacedPoints(SPINE - 1);
      points.forEach((p: Vector2, k) => {
        const j = ((i * 2 + s) * SPINE + k) * 2;
        out[j] = (x + p.x) * scale;
        out[j + 1] = (p.y - 0.5) * scale;
      });
    });
    x += g.width + GAP;
  });
  return out;
}

const alphabet: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 11, key: [-3, 5, 6], reach: 4.2, map: 1536, fill: 1.1, sun: 1.9 });
  const targets = words.map(setWord);
  const count = STROKES * SPINE;
  const position = targets[0].slice();
  const velocity = new Float32Array(count * 2);
  const materials = Array.from(
    { length: 4 },
    () => new MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22, envMapIntensity: 0.7 }),
  );

  // Index is the same for every stroke.
  const index: number[] = [];
  for (let r = 0; r < RINGS - 1; r++)
    for (let s = 0; s < SIDES; s++) {
      const a = r * SIDES + s;
      const b = r * SIDES + ((s + 1) % SIDES);
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
    }
  const group = new Group();
  const strokes = Array.from({ length: STROKES }, (_, i) => {
    const geometry = new BufferGeometry();
    for (const name of ["position", "normal"])
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3).setUsage(DynamicDrawUsage));
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, materials[i >> 1]);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return geometry;
  });
  const wall = createShadowCatcher(24, 0.24);
  wall.mesh.position.z = -0.75;
  scene.add(group, wall.mesh);

  let word = 0;
  let since = 0;
  let presses = -1;
  let radius = 0.24;

  /** Inflates one stroke around its spine, with round ends. */
  const inflate = (stroke: number, t: number) => {
    const geometry = strokes[stroke];
    const pos = geometry.getAttribute("position") as BufferAttribute;
    const nor = geometry.getAttribute("normal") as BufferAttribute;
    const start = stroke * SPINE;
    const z = stroke % 2 ? 0.05 : 0;
    for (let r = 0; r < RINGS; r++) {
      const head = r < CAP;
      const tail = r >= RINGS - CAP;
      const k = head ? 0 : tail ? SPINE - 1 : r - CAP;
      const a = (start + Math.max(0, k - 1)) * 2;
      const b = (start + Math.min(SPINE - 1, k + 1)) * 2;
      let tx = position[b] - position[a];
      let ty = position[b + 1] - position[a + 1];
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      // Caps are quarter circles that close beyond the last spine point.
      const c = head ? (1 - r / CAP) * (Math.PI / 2) : tail ? ((r - RINGS + CAP + 1) / CAP) * (Math.PI / 2) : 0;
      const dir = head ? -1 : 1;
      const along = Math.sin(c) * dir;
      const around = Math.cos(c);
      const puff = radius * (1 + Math.sin(t * 1.7 + stroke + k * 0.16) * 0.035);
      const x = position[(start + k) * 2];
      const y = position[(start + k) * 2 + 1];
      for (let s = 0; s < SIDES; s++) {
        const q = (s / SIDES) * Math.PI * 2;
        const nx = -ty * Math.cos(q) * around + tx * along;
        const ny = tx * Math.cos(q) * around + ty * along;
        const nz = Math.sin(q) * around;
        const j = r * SIDES + s;
        pos.setXYZ(j, x + nx * puff, y + ny * puff, z + nz * puff);
        nor.setXYZ(j, nx, ny, nz);
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
  };

  return {
    scene,
    camera,
    fit: 1.18,
    update(v) {
      const still = v.dt > 1;
      if (presses < 0) presses = v.presses;
      if (!still) since += v.dt;
      if (!still && ((v.presses !== presses && since > 0.35) || since > 5.5)) {
        word = (word + 1) % words.length;
        since = 0;
      }
      presses = v.presses;
      radius = damp(radius, 0.13 + v.amount * 0.22, 5, v.dt);

      const half = Math.tan((camera.fov * Math.PI) / 360) * 11;
      const zoom = v.zoom * Math.min(1, v.aspect / 1.18);
      const mx = ((v.px - v.x) * half * v.aspect) / zoom;
      const my = ((v.py - v.y) * half) / zoom;
      const next = targets[word];
      const before = targets[(word + words.length - 1) % words.length];
      const dt = Math.min(v.dt, 1 / 30);
      for (let i = 0; i < count; i++) {
        const letter = Math.floor(i / SPINE) >> 1;
        const j = i * 2;
        // Letters change one after another.
        const goal = still || since > letter * 0.13 ? next : before;
        let gx = goal[j];
        let gy = goal[j + 1] + Math.sin(v.t * 1.1 + letter * 0.9) * 0.05 + v.exit * (0.6 + letter * 0.5);
        gx += v.exit * (letter - 1.5) * 0.5;
        if (still) {
          position[j] = gx;
          position[j + 1] = gy;
          continue;
        }
        const dx = position[j] - mx;
        const dy = position[j + 1] - my;
        const push = Math.exp(-(dx * dx + dy * dy) * 1.9) * v.near * (0.55 + v.burst * 0.9);
        const d = Math.hypot(dx, dy) + 0.15;
        gx += (dx / d) * push;
        gy += (dy / d) * push;
        // Springs, so letters overshoot a little and wobble home.
        velocity[j] += ((gx - position[j]) * 130 - velocity[j] * 13) * dt;
        velocity[j + 1] += ((gy - position[j + 1]) * 130 - velocity[j + 1] * 13) * dt;
        position[j] += velocity[j] * dt;
        position[j + 1] += velocity[j + 1] * dt;
      }
      for (let s = 0; s < STROKES; s++) inflate(s, v.t);
      group.rotation.set(-v.py * 0.14, (v.px - v.x) * 0.2, 0);
      materials[0].color.copy(v.colors.a);
      materials[1].color.copy(v.colors.b);
      materials[2].color.copy(v.colors.paper);
      materials[3].color.copy(v.colors.c);
      wall.material.color.copy(v.colors.ink);
    },
  };
};

export default alphabet;
