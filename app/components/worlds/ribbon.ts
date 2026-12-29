import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshPhysicalMaterial, SphereGeometry,
} from "three";
import { createShadowCatcher, createStudio, damp, inject, injectShadow, type WorldFactory } from "../engine/kit";

const ALONG = 560;
/** Cross-section: a flat strip with rounded edges. Position and direction of each side. */
const HALF_WIDTH = 0.44;
const HALF_THICK = 0.034;

function createBand() {
  const profile: [number, number][] = [];
  const flat = 14;
  const round = 5;
  const inner = HALF_WIDTH - HALF_THICK;
  for (let i = 0; i <= flat; i++) profile.push([-inner + (2 * inner * i) / flat, HALF_THICK]);
  for (let i = 1; i < round; i++) {
    const a = Math.PI / 2 - (Math.PI * i) / round;
    profile.push([inner + Math.cos(a) * HALF_THICK, Math.sin(a) * HALF_THICK]);
  }
  for (let i = 0; i <= flat; i++) profile.push([inner - (2 * inner * i) / flat, -HALF_THICK]);
  for (let i = 1; i < round; i++) {
    const a = -Math.PI / 2 - (Math.PI * i) / round;
    profile.push([-inner + Math.cos(a) * HALF_THICK, Math.sin(a) * HALF_THICK]);
  }
  const m = profile.length;
  const position = new Float32Array((ALONG + 1) * m * 3);
  const index: number[] = [];
  for (let i = 0; i <= ALONG; i++)
    for (let j = 0; j < m; j++) {
      // Not a real position: x,y are the section, z is the distance along the band.
      position.set([profile[j][0], profile[j][1], i / ALONG], (i * m + j) * 3);
      if (i < ALONG) {
        const a = i * m + j;
        const b = i * m + ((j + 1) % m);
        index.push(a, b, a + m, b, b + m, a + m);
      }
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(position.length), 3));
  geometry.setIndex(index);
  return geometry;
}

const head = /* glsl */ `
uniform float uTime, uTwist, uSwell;
varying float vAcross;
vec3 course(float u) {
  float a = u * 6.2831853;
  float w = 1.0 + 0.06 * sin(a * 2.0 + uTime * 0.7) + uSwell * 0.12 * sin(a * 3.0 - uTime * 1.3);
  return vec3(sin(a) + 1.62 * sin(2.0 * a), cos(a) - 1.62 * cos(2.0 * a), -1.35 * sin(3.0 * a)) * 0.62 * w;
}
vec3 strip(float u, vec2 s) {
  vec3 c = course(u);
  vec3 tangent = normalize(course(u + 0.002) - course(u - 0.002));
  vec3 side = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
  vec3 up = cross(side, tangent);
  float turn = u * 6.2831853 * uTwist + uTime * 0.35 + 0.5 * sin(u * 12.566 + uTime * 0.4);
  float cs = cos(turn), sn = sin(turn);
  return c + (side * cs + up * sn) * s.x + (up * cs - side * sn) * s.y;
}`;

const body = /* glsl */ `
{
  float u = position.z;
  vec2 s = position.xy;
  transformed = strip(u, s);
  vec3 du = strip(u + 0.003, s) - strip(u - 0.003, s);
  // Walk around the rounded section to get the second direction.
  float inner = ${(HALF_WIDTH - HALF_THICK).toFixed(3)};
  vec2 out2 = abs(s.x) > inner ? normalize(vec2(s.x - sign(s.x) * inner, s.y)) : vec2(0.0, sign(s.y));
  vec3 across = strip(u, s + vec2(out2.y, -out2.x) * 0.01) - transformed;
  objectNormal = normalize(cross(across, du));
  vAcross = s.x / ${HALF_WIDTH.toFixed(3)} * (s.y >= 0.0 ? 1.0 : -1.0);
}`;

const ribbon: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 10.5, reach: 3.6, fill: 1.15, sun: 2 });
  const uniforms = {
    uTime: { value: 0 }, uTwist: { value: 2 }, uSwell: { value: 0 },
    uS0: { value: new Color() }, uS1: { value: new Color() }, uS2: { value: new Color() }, uS3: { value: new Color() },
  };
  const injection = {
    uniforms,
    head,
    body,
    fragmentHead: "varying float vAcross;\nuniform vec3 uS0, uS1, uS2, uS3;",
    // Five painted stripes with crisp, anti-aliased edges.
    color: /* glsl */ `
    float at = (vAcross * 0.5 + 0.5) * 5.0;
    float soft = fwidth(at);
    vec3 stripe = uS0;
    stripe = mix(stripe, uS1, smoothstep(1.0 - soft, 1.0 + soft, at));
    stripe = mix(stripe, uS2, smoothstep(2.0 - soft, 2.0 + soft, at));
    stripe = mix(stripe, uS3, smoothstep(3.0 - soft, 3.0 + soft, at));
    stripe = mix(stripe, uS0, smoothstep(4.0 - soft, 4.0 + soft, at));
    diffuseColor.rgb = stripe;`,
  };
  const material = inject(
    new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.28, envMapIntensity: 0.55 }),
    injection,
  );
  const band = new Mesh(createBand(), material);
  band.frustumCulled = false;
  band.castShadow = true;
  band.receiveShadow = true;
  injectShadow(band, injection);
  const sculpture = new Group();
  sculpture.add(band);

  // Glass: almost nothing but reflections and a tinted edge.
  const glass = new MeshPhysicalMaterial({
    transparent: true, opacity: 0.32, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6, depthWrite: false,
  });
  const sphere = new SphereGeometry(1, 48, 32);
  const beads = [
    { r: 0.62, x: 0, y: 0, z: 0.1, s: 0 },
    { r: 0.24, x: 1.9, y: 1.15, z: 0.5, s: 1.4 },
    { r: 0.36, x: -1.95, y: -1.05, z: 0.7, s: 3.1 },
  ].map((b) => {
    const mesh = new Mesh(sphere, glass);
    mesh.scale.setScalar(b.r);
    mesh.castShadow = true;
    scene.add(mesh);
    return { ...b, mesh };
  });

  const wall = createShadowCatcher(22, 0.26);
  wall.mesh.position.z = -2.3;
  scene.add(sculpture, wall.mesh);
  let spin = 0;

  return {
    scene,
    camera,
    fit: 1.02,
    update(v) {
      const mx = v.px - v.x;
      spin += v.dt > 1 ? 0 : v.dt * (0.16 + v.energy * 0.25 + v.burst * 3.2);
      sculpture.rotation.set(
        damp(sculpture.rotation.x, -0.28 - v.py * 0.38 + v.exit * 0.8, 4, v.dt),
        damp(sculpture.rotation.y, 0.2 + mx * 0.6 + Math.sin(v.t * 0.24) * 0.3, 4, v.dt),
        spin + v.exit * 1.2,
      );
      uniforms.uTime.value = v.t;
      // Whole turns only, or the band would not close on itself.
      const twist = Math.round(1 + v.amount * 4);
      uniforms.uTwist.value = damp(uniforms.uTwist.value, twist, 3, v.dt);
      uniforms.uSwell.value = v.energy + v.burst;
      beads.forEach((b, i) => {
        b.mesh.position.set(
          b.x + Math.sin(v.t * 0.5 + b.s) * 0.14 + mx * 0.2 * i,
          b.y + Math.cos(v.t * 0.42 + b.s) * 0.18 + v.py * 0.14 * i,
          b.z,
        );
      });
      uniforms.uS0.value.copy(v.colors.a);
      uniforms.uS1.value.copy(v.colors.paper);
      uniforms.uS2.value.copy(v.colors.b);
      uniforms.uS3.value.copy(v.colors.c);
      glass.color.copy(v.colors.b).lerp(v.colors.paper, 0.5);
      wall.material.color.copy(v.colors.ink);
    },
  };
};

export default ribbon;
