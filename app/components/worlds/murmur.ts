import {
  BufferAttribute, BufferGeometry, Color, Mesh, Points, ShaderMaterial, TorusKnotGeometry, Vector2, Vector3,
} from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

import { getMarkShapes, insidePolygon } from "../engine/formations";
import { createStudio, damp, rand, TAU, type WorldFactory } from "../engine/kit";

const COUNT = 14000;
type Shape = Float32Array;

const fill = (at: (i: number, out: Vector3) => void): Shape => {
  const array = new Float32Array(COUNT * 3);
  const p = new Vector3();
  for (let i = 0; i < COUNT; i++) {
    at(i, p);
    p.toArray(array, i * 3);
  }
  return array;
};

/** The shapes the flock settles into, in order. */
const shapes: (() => Shape)[] = [
  // A shell with a loose ring around it.
  () =>
    fill((i, p) => {
      if (i % 4 === 0) {
        const a = rand(i) * TAU;
        const r = 2.05 + Math.pow(rand(i + 9), 2) * 0.55;
        p.set(Math.cos(a) * r, (rand(i + 4) - 0.5) * 0.09, Math.sin(a) * r);
        p.applyAxisAngle(new Vector3(0, 0, 1), 0.38);
        return;
      }
      const y = 1 - (2 * (i + 0.5)) / COUNT;
      const a = i * 2.399963;
      const r = Math.sqrt(1 - y * y);
      p.set(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(1.32 + rand(i) * 0.05);
    }),
  // Knot.
  () => {
    const sampler = new MeshSurfaceSampler(new Mesh(new TorusKnotGeometry(1.15, 0.36, 160, 20, 2, 3))).build();
    let seed = 0;
    // The sampler accepts any source of randomness; a fixed one keeps visits identical.
    (sampler as unknown as { randomFunction: () => number }).randomFunction = () => rand(seed++);
    return fill((_, p) => {
      sampler.sample(p);
    });
  },
  // Flower head: spirals of seeds that open into petals.
  () =>
    fill((i, p) => {
      const t = i / COUNT;
      const a = i * 2.399963;
      const petal = Math.pow(Math.abs(Math.cos(a * 3.5)), 0.6);
      const r = Math.sqrt(t) * (1.1 + petal * 1.15 * t);
      p.set(Math.cos(a) * r, Math.sin(a) * r, 0.75 - r * r * 0.32 + Math.sin(petal * 3) * 0.16 + (rand(i) - 0.5) * 0.06);
    }),
  // The IconiqEng mark.
  () => {
    const outlines = getMarkShapes().map((s) => s.shape.getPoints(12));
    let seed = 0;
    return fill((_, p) => {
      let x = 0;
      let y = 0;
      do {
        x = (rand(seed++) - 0.5) * 2.8;
        y = (rand(seed++) - 0.5) * 3.6;
      } while (!outlines.some((o) => insidePolygon(x, y, o)));
      p.set(x, y, (rand(seed++) - 0.5) * 0.42);
    });
  },
  // Rolling water.
  () =>
    fill((i, p) => {
      const x = (rand(i) - 0.5) * 5.4;
      const z = (rand(i + 5) - 0.5) * 3.6;
      p.set(x, Math.sin(x * 1.5 + z) * 0.32 + Math.cos(z * 2.1 - x * 0.6) * 0.24 - 0.1, z);
    }),
];

const vertexShader = /* glsl */ `
attribute vec3 aNext;
attribute vec4 aSeed;
uniform float uTime, uMorph, uScatter, uPixels, uNear, uBurst, uEnergy, uAspect;
uniform vec2 uPointer;
uniform vec3 uA, uB, uC, uPaper;
varying vec3 vColor;
varying float vFade;
void main() {
  float go = smoothstep(0.0, 1.0, clamp(uMorph * 1.7 - aSeed.x * 0.7, 0.0, 1.0));
  vec3 p = mix(position, aNext, go);
  // In flight the flock swirls instead of sliding in straight lines.
  float air = sin(go * 3.14159);
  float a = air * (1.2 + aSeed.y * 1.6);
  p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
  p *= 1.0 + air * (0.25 + aSeed.z * 0.55);
  float loose = 0.012 + uScatter * uScatter * 0.75 * aSeed.w * aSeed.w + uEnergy * 0.03;
  p += loose * vec3(sin(uTime * 0.9 + aSeed.x * 40.0), cos(uTime * 0.8 + aSeed.y * 40.0), sin(uTime * 0.7 + aSeed.z * 40.0));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  // Part around the pointer, on screen, so it feels the same from any angle.
  vec2 away = (clip.xy / clip.w - uPointer) * vec2(uAspect, 1.0);
  float d = length(away);
  float push = exp(-d * d * 26.0) * (0.36 + uBurst * 1.5) * uNear;
  mv.xy += normalize(away + 1e-4) * push;
  mv.z += push * 0.7 * (aSeed.z - 0.3);
  gl_Position = projectionMatrix * mv;

  float size = (aSeed.w > 0.965 ? 0.085 : 0.026 + aSeed.y * 0.022);
  gl_PointSize = max(1.5, size * uPixels * projectionMatrix[1][1] * 0.5 / -mv.z);
  float pick = fract(aSeed.x * 7.0 + aSeed.y * 3.0);
  vColor = pick < 0.46 ? uA : pick < 0.74 ? uB : pick < 0.92 ? uC : uPaper;
  vFade = smoothstep(-13.5, -8.0, mv.z);
}`;

const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vFade;
uniform vec3 uGround;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r = dot(q, q);
  if (r > 1.0) discard;
  // Shade each speck as a tiny ball rather than a flat dot.
  float light = 0.72 + 0.4 * dot(vec3(q.x, -q.y, sqrt(1.0 - r)), normalize(vec3(-0.5, 0.75, 0.55)));
  gl_FragColor = vec4(mix(uGround * 1.25, vColor * light, 0.35 + 0.65 * vFade), smoothstep(1.0, 0.72, r));
  #include <colorspace_fragment>
}`;

const murmur: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 9.4 });
  const cache = new Map<number, Shape>();
  const shape = (i: number) => {
    const k = i % shapes.length;
    let s = cache.get(k);
    if (!s) cache.set(k, (s = shapes[k]()));
    return s;
  };

  const geometry = new BufferGeometry();
  const from = new BufferAttribute(shape(0).slice(), 3);
  const to = new BufferAttribute(shape(1).slice(), 3);
  geometry.setAttribute("position", from);
  geometry.setAttribute("aNext", to);
  geometry.setAttribute("aSeed", new BufferAttribute(Float32Array.from({ length: COUNT * 4 }, (_, i) => rand(i * 1.7)), 4));
  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uScatter: { value: 0.5 }, uPixels: { value: 800 }, uNear: { value: 0 },
    uBurst: { value: 0 }, uEnergy: { value: 0 }, uAspect: { value: 1 }, uPointer: { value: new Vector2() },
    uA: { value: new Color() }, uB: { value: new Color() }, uC: { value: new Color() },
    uPaper: { value: new Color() }, uGround: { value: new Color() },
  };
  const flock = new Points(geometry, new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true }));
  flock.frustumCulled = false;
  scene.add(flock);

  let current = 0;
  let morph = 0;
  let hold = 0;
  let presses = -1;

  return {
    scene,
    camera,
    fit: 1.02,
    update(v) {
      if (presses < 0) presses = v.presses;
      const settled = morph === 0;
      const still = v.dt > 1;
      if (settled && !still) hold += v.dt;
      // Move on when pressed, or after a quiet while.
      if (settled && !still && (v.presses !== presses || hold > 6.5)) {
        presses = v.presses;
        hold = 0;
        morph = 0.0001;
      }
      if (morph > 0) {
        morph += v.dt / 2.6;
        if (morph >= 1 || still) {
          current++;
          from.copyArray(shape(current));
          to.copyArray(shape(current + 1));
          from.needsUpdate = true;
          to.needsUpdate = true;
          morph = 0;
        }
      }
      uniforms.uMorph.value = morph;
      uniforms.uTime.value = v.t;
      uniforms.uScatter.value = damp(uniforms.uScatter.value, Math.max(0, v.amount * 1.5 - 0.62) + v.exit * 1.4, 4, v.dt);
      uniforms.uPixels.value = v.pixels;
      uniforms.uNear.value = v.near;
      uniforms.uBurst.value = v.burst;
      uniforms.uEnergy.value = v.energy;
      uniforms.uAspect.value = v.aspect;
      uniforms.uPointer.value.set(v.px, v.py);
      flock.rotation.set(0.22 - v.py * 0.2, Math.sin(v.t * 0.16) * 0.55 + (v.px - v.x) * 0.35, 0);
      flock.position.y = v.exit * 0.8;
      uniforms.uA.value.copy(v.colors.a);
      uniforms.uB.value.copy(v.colors.b);
      uniforms.uC.value.copy(v.colors.c);
      uniforms.uPaper.value.copy(v.colors.paper);
      uniforms.uGround.value.copy(v.colors.ground);
    },
  };
};

export default murmur;
