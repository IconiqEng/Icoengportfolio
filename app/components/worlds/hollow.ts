import {
  BufferAttribute, BufferGeometry, Color, Fog, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, PlaneGeometry, Points, PointsMaterial, ShaderMaterial, SphereGeometry, TorusGeometry,
  Vector3,
} from "three";
import { createStudio, damp, inject, lerp, rand, TAU, type WorldFactory } from "../engine/kit";

/** Length of the valley before it repeats. */
const LENGTH = 46;
const PER_KIND = 26;

/** A stone worn smooth: a sphere pushed around by slow waves. */
function pebble(seed: number) {
  const geometry = new IcosahedronGeometry(1, 12);
  const p = geometry.getAttribute("position") as BufferAttribute;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 2.1 + seed) * 0.13 + Math.sin(v.y * 2.7 + seed * 2) * 0.1 + Math.sin(v.z * 2.3 - seed) * 0.12;
    v.multiplyScalar(1 + n);
    p.setXYZ(i, v.x, v.y * 0.74, v.z);
  }
  // The icosahedron is not indexed, so smooth normals come from the wave itself.
  const normal = geometry.getAttribute("normal") as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.y /= 0.74 * 0.74;
    v.normalize().toArray(normal.array, i * 3);
  }
  return geometry;
}

const hollow: WorldFactory = () => {
  const { scene, camera, light, sky } = createStudio({ distance: 0, fov: 48, key: [2, 5, -4], fill: 1.5, sun: 1.9 });
  light.castShadow = false;
  const fog = new Fog("#344e41", 4, 27);
  scene.fog = fog;

  const kinds = [
    pebble(1),
    pebble(4),
    new TorusGeometry(1, 0.2, 20, 60),
    new TorusGeometry(1.1, 0.26, 20, 48, Math.PI),
    new SphereGeometry(0.9, 36, 24),
  ].map((geometry) => {
    const material = new MeshStandardMaterial({ roughness: 0.6, envMapIntensity: 0.65 });
    const mesh = new InstancedMesh(geometry, material, PER_KIND);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, material };
  });

  const things = kinds.flatMap((_, kind) =>
    Array.from({ length: PER_KIND }, (_, i) => {
      const s = kind * 100 + i;
      const angle = rand(s) * TAU;
      const radius = 2.1 + rand(s + 11) * 5.2;
      return {
        kind,
        i,
        x: Math.cos(angle) * radius,
        y: Math.max(-1.15, Math.sin(angle) * radius * 0.62) + 0.5,
        z: rand(s + 23) * LENGTH,
        size: 0.16 + Math.pow(rand(s + 31), 2.2) * 0.85,
        spin: (rand(s + 41) - 0.5) * 0.7,
        phase: rand(s + 53) * TAU,
        keep: rand(s + 67),
      };
    }),
  );

  // The valley floor, rising to hills on both sides.
  const land = { uTravel: { value: 0 }, uCrest: { value: new Color() } };
  const landMaterial = inject(new MeshStandardMaterial({ roughness: 0.95, envMapIntensity: 0.4 }), {
    uniforms: land,
    head: /* glsl */ `
    uniform float uTravel;
    varying float vHeight;
    float ground(vec2 p) {
      float z = (p.y + uTravel) * ${(TAU / LENGTH).toFixed(6)};
      float hills = sin(p.x * 0.55 + z * 3.0) * 0.6 + sin(p.x * 0.31 - z * 5.0) * 0.7 + sin(z * 8.0 + p.x) * 0.25;
      return hills * smoothstep(0.6, 6.0, abs(p.x)) + pow(abs(p.x) * 0.34, 1.7) * 0.62;
    }`,
    body: /* glsl */ `
    {
      float h = ground(position.xy);
      transformed.z += h;
      vec2 e = vec2(0.05, 0.0);
      objectNormal = normalize(vec3(h - ground(position.xy + e.xy), h - ground(position.xy + e.yx), 0.05));
      vHeight = h;
    }`,
    fragmentHead: "varying float vHeight;\nuniform vec3 uCrest;",
    color: "diffuseColor.rgb = mix(diffuseColor.rgb, uCrest, smoothstep(0.0, 3.4, vHeight) * 0.75);",
  });
  const terrain = new Mesh(new PlaneGeometry(34, 34, 110, 110), landMaterial);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0, -2.1, -14);
  terrain.frustumCulled = false;
  scene.add(terrain);

  // A low sun and its haze, far beyond the fog.
  const sunMaterial = new MeshBasicMaterial({ fog: false });
  const sun = new Mesh(new SphereGeometry(2.5, 48, 32), sunMaterial);
  const haze = new ShaderMaterial({
    uniforms: { uColor: { value: new Color() } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
    varying vec2 vUv;
    uniform vec3 uColor;
    void main() {
      float d = length(vUv - 0.5) * 2.0;
      gl_FragColor = vec4(uColor, pow(max(0.0, 1.0 - d), 2.2) * 0.62);
      #include <colorspace_fragment>
    }`,
    transparent: true,
    depthWrite: false,
  });
  const glow = new Mesh(new PlaneGeometry(38, 30), haze);
  sun.position.set(1.2, 1.7, -40);
  glow.position.set(1.2, 1.7, -42);
  scene.add(glow, sun);

  const DUST = 420;
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute(
    "position",
    new BufferAttribute(Float32Array.from({ length: DUST * 3 }, (_, i) => (rand(i) - 0.5) * [16, 9, 30][i % 3]), 3),
  );
  const dustMaterial = new PointsMaterial({ size: 0.035, transparent: true, opacity: 0.7 });
  dustMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\nif (length(gl_PointCoord - 0.5) > 0.5) discard;",
    );
  };
  const dust = new Points(dustGeometry, dustMaterial);
  dust.position.z = -13;
  scene.add(dust);

  const dummy = new Object3D();
  let travel = 0;
  let speed = 1;

  return {
    scene,
    camera,
    fit: 0.62,
    update(v) {
      speed = damp(speed, 0.85 + v.energy * 0.7 + v.burst * 13, 3, v.dt);
      travel += v.dt > 1 ? 0 : v.dt * speed;
      // Scrolling the page flies through the valley too.
      const along = travel + v.exit * 11;
      camera.position.set(
        damp(camera.position.x, v.px * 0.7, 3, v.dt),
        damp(camera.position.y, 0.1 + v.py * 0.4 + Math.sin(v.t * 0.4) * 0.06, 3, v.dt),
        0,
      );
      camera.rotation.set(v.py * 0.09, -v.px * 0.16, -v.px * 0.025);
      const density = 0.2 + v.amount * 0.85;
      for (const o of things) {
        const z = ((o.z + along) % LENGTH) - LENGTH + 2;
        const bob = Math.sin(v.t * 0.5 + o.phase) * 0.16;
        dummy.position.set(o.x, o.y + bob, z);
        dummy.rotation.set(v.t * o.spin * 0.6 + o.phase, v.t * o.spin + o.phase * 2, o.phase);
        dummy.scale.setScalar(o.keep < density ? o.size * (1 + v.burst * 0.12) : 0);
        dummy.updateMatrix();
        kinds[o.kind].mesh.setMatrixAt(o.i, dummy.matrix);
      }
      kinds.forEach(({ mesh }) => {
        mesh.instanceMatrix.needsUpdate = true;
      });
      land.uTravel.value = along;
      dust.position.z = -13 + ((along * 0.6) % 6);
      dust.rotation.z = v.t * 0.01;
      dustMaterial.opacity = lerp(0.4, 0.9, v.energy);

      fog.color.copy(v.colors.ground);
      sky.groundColor.copy(v.colors.ground);
      kinds[0].material.color.copy(v.colors.b);
      kinds[1].material.color.copy(v.colors.c);
      kinds[2].material.color.copy(v.colors.a);
      kinds[3].material.color.copy(v.colors.paper);
      kinds[4].material.color.copy(v.colors.a).lerp(v.colors.b, 0.5);
      landMaterial.color.copy(v.colors.ground).multiplyScalar(0.8);
      land.uCrest.value.copy(v.colors.c);
      sunMaterial.color.copy(v.colors.a).lerp(v.colors.paper, 0.25);
      haze.uniforms.uColor.value.copy(v.colors.a).lerp(v.colors.b, 0.35);
      dustMaterial.color.copy(v.colors.paper);
    },
  };
};

export default hollow;
