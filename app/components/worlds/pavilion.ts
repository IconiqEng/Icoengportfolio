import {
  BufferGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshStandardMaterial, Object3D, Shape,
  SphereGeometry, TorusGeometry, type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { castShadows, createShadowCatcher, createStudio, damp, TAU, type WorldFactory } from "../engine/kit";

const RISE = 0.62;

/** One wall panel with an arched opening. */
function arch(width: number, height: number, depth: number) {
  const w = width / 2;
  const shape = new Shape();
  const r = w * 0.66;
  const spring = height * 0.88 - r;
  shape.moveTo(-w, 0).lineTo(-r, 0).lineTo(-r, spring);
  shape.absarc(0, spring, r, Math.PI, 0, true);
  shape.lineTo(r, 0).lineTo(w, 0).lineTo(w, height).lineTo(-w, height).closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -depth / 2);
}

/** Arches arranged as a closed colonnade with the given number of sides. */
function arcade(sides: number, perSide: number, radius: number, height: number) {
  const parts: BufferGeometry[] = [];
  const side = 2 * radius * Math.tan(Math.PI / sides);
  const step = side / perSide;
  for (let s = 0; s < sides; s++)
    for (let i = 0; i < perSide; i++)
      parts.push(
        arch(step * 1.002, height, 0.07)
          .translate((i - (perSide - 1) / 2) * step, 0, radius)
          .rotateY((s / sides) * TAU),
      );
  return mergeGeometries(parts);
}

/** Slab with a softened edge, any number of sides. */
function slab(sides: number, radius: number, thickness: number) {
  const r = sides > 12 ? radius : radius / Math.cos(Math.PI / sides);
  const geometry = new CylinderGeometry(r, r, thickness, sides > 12 ? 72 : sides);
  if (sides <= 12) geometry.rotateY(Math.PI / sides);
  return geometry;
}

interface Storey {
  sides: number;
  per: number;
  radius: number;
  spin: number;
  wall: 0 | 1 | 2 | 3;
  floor: 0 | 1 | 2 | 3;
}

const storeys: Storey[] = [
  { sides: 4, per: 4, radius: 1.36, spin: 0.05, wall: 3, floor: 0 },
  { sides: 20, per: 1, radius: 1.16, spin: -0.09, wall: 0, floor: 3 },
  { sides: 4, per: 3, radius: 0.94, spin: 0.13, wall: 1, floor: 3 },
  { sides: 6, per: 2, radius: 0.8, spin: -0.17, wall: 3, floor: 0 },
  { sides: 14, per: 1, radius: 0.62, spin: 0.21, wall: 0, floor: 2 },
];

const pavilion: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 11, fov: 27, key: [-4.5, 6.5, 4], reach: 3.6, map: 1536, fill: 0.85, sun: 2.5 });
  camera.position.set(0, 3.5, 10.4);
  camera.lookAt(0, 0.1, 0);

  const paint = Array.from({ length: 4 }, () => new MeshStandardMaterial({ roughness: 0.86, envMapIntensity: 0.45 }));
  const building = new Group();
  const add = (parent: Group, geometry: BufferGeometry, material: Material) => {
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  const levels = storeys.map((s) => {
    const group = new Group();
    add(group, slab(s.sides, s.radius + 0.12, 0.09), paint[s.floor]);
    add(group, arcade(s.sides, s.per, s.radius, RISE - 0.09).translate(0, 0.045, 0), paint[s.wall]);
    building.add(group);
    return group;
  });

  const crown = new Group();
  add(crown, slab(40, 0.66, 0.08), paint[3]);
  add(crown, new SphereGeometry(0.5, 40, 20, 0, TAU, 0, Math.PI / 2).translate(0, 0.04, 0), paint[0]);
  add(crown, new SphereGeometry(0.1, 20, 14).translate(0, 0.64, 0), paint[1]);
  building.add(crown);

  const base = new Group();
  add(base, slab(40, 2.12, 0.12).translate(0, -0.13, 0), paint[3]);
  add(base, slab(40, 2.42, 0.12).translate(0, -0.25, 0), paint[1]);
  building.add(base);

  // Spiral stair that climbs the outside.
  const STEPS = 58;
  const stairs = new InstancedMesh(
    new ExtrudeGeometry(
      new Shape().moveTo(0, -0.085).lineTo(0.42, -0.115).lineTo(0.42, 0.115).lineTo(0, 0.085).closePath(),
      { depth: 0.055, bevelEnabled: false },
    ).rotateX(-Math.PI / 2),
    paint[2],
    STEPS,
  );
  stairs.frustumCulled = false;
  building.add(stairs);

  // Orbiting hoops and globes, on their own slow clocks.
  const hoop = add(building, new TorusGeometry(2.02, 0.026, 10, 120), paint[2]);
  const globes = [0, 1, 2].map((i) => add(building, new SphereGeometry([0.2, 0.13, 0.27][i], 32, 20), paint[[0, 3, 1][i]]));
  castShadows(building);
  building.position.y = -1.55;
  scene.add(building);

  const floor = createShadowCatcher(24, 0.24);
  floor.mesh.rotation.x = -Math.PI / 2;
  floor.mesh.position.y = -1.87;
  scene.add(floor.mesh);

  const step = new Object3D();
  let turn = 0.5;
  let lift = 0;

  return {
    scene,
    camera,
    fit: 1.02,
    update(v) {
      const mx = v.px - v.x;
      if (v.dt < 1) turn += v.dt * (0.07 + v.energy * 0.08);
      building.rotation.y = damp(building.rotation.y, turn + mx * 0.85 + v.exit * 1.4, 4, v.dt);
      building.rotation.x = damp(building.rotation.x, -v.py * 0.13, 4, v.dt);
      lift = damp(lift, v.burst * 0.34 + v.exit * 0.9 + v.energy * 0.05, 7, v.dt);
      const rise = RISE * (0.72 + v.amount * 0.56) + lift;
      levels.forEach((level, i) => {
        level.position.y = i * rise + Math.sin(v.t * 0.7 + i * 0.9) * 0.022;
        level.rotation.y = v.t * storeys[i].spin * (1 + v.energy) + (i % 2 ? -1 : 1) * v.burst * 0.8;
      });
      const top = levels.length * rise;
      crown.position.y = top + Math.sin(v.t * 0.7 + 4.5) * 0.022;
      for (let i = 0; i < STEPS; i++) {
        const t = i / (STEPS - 1);
        const angle = t * TAU * 1.75 + v.t * 0.05;
        const ripple = Math.sin(v.t * 1.4 - i * 0.22) * 0.025;
        step.position.set(Math.cos(angle) * 1.52, t * (top - 0.1) + ripple, -Math.sin(angle) * 1.52);
        step.rotation.set(0, angle, 0);
        step.scale.setScalar(1 - t * 0.28);
        step.updateMatrix();
        stairs.setMatrixAt(i, step.matrix);
      }
      stairs.instanceMatrix.needsUpdate = true;
      hoop.position.y = top * 0.62;
      hoop.rotation.set(Math.PI / 2 + Math.sin(v.t * 0.33) * 0.42, Math.cos(v.t * 0.27) * 0.34, 0);
      globes.forEach((g, i) => {
        const a = v.t * [0.34, -0.5, 0.22][i] + i * 2.1;
        g.position.set(Math.cos(a) * 2.02, top * [0.62, 0.95, 0.3][i] + Math.sin(a * 1.4) * 0.35, Math.sin(a) * 2.02);
      });
      paint[0].color.copy(v.colors.a);
      paint[1].color.copy(v.colors.b);
      paint[2].color.copy(v.colors.c);
      paint[3].color.copy(v.colors.paper);
      floor.material.color.copy(v.colors.ink);
    },
  };
};

export default pavilion;
