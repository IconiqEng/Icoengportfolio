import {
  BufferAttribute, CatmullRomCurve3, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  Object3D, PlaneGeometry, SphereGeometry, TubeGeometry, Vector3,
} from "three";
import { castShadows, createStudio, damp, inject, injectShadow, lerp, type WorldFactory } from "../engine/kit";

const GOLDEN = 2.399963;

/** A cupped teardrop, one unit long, growing along y. */
function createPetal() {
  const geometry = new PlaneGeometry(1, 1, 8, 22);
  const p = geometry.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const v = p.getY(i) + 0.5;
    const width = 0.045 * (1 - v) + 0.3 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 1.25))), 0.62);
    p.setXYZ(i, u * width, v * (1 - 0.05 * u * u), u * u * width * 0.42 + 0.26 * v * v - 0.12 * v ** 5);
  }
  geometry.computeVertexNormals();
  return geometry;
}

interface Flower {
  x: number;
  y: number;
  z: number;
  size: number;
  petals: number;
  phase: number;
  /** Which palette colour the outer petals lead with. */
  lead: number;
}

const flowers: Flower[] = [
  { x: 0.1, y: 0.62, z: 0.2, size: 1.42, petals: 96, phase: 0, lead: 0 },
  { x: -1.45, y: -0.12, z: -0.5, size: 0.8, petals: 60, phase: 1.7, lead: 1 },
  { x: 1.5, y: -0.42, z: 0.5, size: 0.66, petals: 52, phase: 3.1, lead: 2 },
];

const clothInjection = (uniforms: Record<string, { value: unknown }>) => ({
  uniforms,
  head: /* glsl */ `
  uniform float uTime, uGust;
  varying float vFold;
  float fold(vec2 p) {
    return sin(p.x * 0.9 + uTime * 0.6 + sin(p.y * 0.8 + uTime * 0.3) * 1.2) * 0.2
      + sin(p.x * 1.9 - p.y * 1.3 + uTime * 0.85) * 0.085 * (1.0 + uGust)
      + sin(p.y * 2.3 + p.x * 0.5 - uTime * 0.5) * 0.06;
  }`,
  body: /* glsl */ `
  {
    float h = fold(position.xy);
    transformed.z += h;
    vec2 e = vec2(0.03, 0.0);
    objectNormal = normalize(vec3(h - fold(position.xy + e.xy), h - fold(position.xy + e.yx), 0.03));
    vFold = h;
  }`,
  fragmentHead: "varying float vFold;\nuniform vec3 uLight;",
  color: "diffuseColor.rgb = mix(diffuseColor.rgb, uLight, smoothstep(0.0, 0.34, vFold) * 0.45);",
});

const bloom: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 9.6, reach: 3.4, fill: 1.35, sun: 2 });
  camera.position.y = 0.5;
  camera.rotation.x = -0.05;
  const petal = createPetal();
  const petalMaterial = new MeshStandardMaterial({ roughness: 0.72, side: DoubleSide, envMapIntensity: 0.6 });
  const seedMaterial = new MeshStandardMaterial({ roughness: 0.8, envMapIntensity: 0.5 });
  const stemMaterial = new MeshStandardMaterial({ roughness: 0.75, envMapIntensity: 0.5 });
  const leafGeometry = createPetal();

  const garden = flowers.map((f) => {
    const head = new Group();
    head.position.set(f.x, f.y, f.z);
    const petals = new InstancedMesh(petal, petalMaterial, f.petals);
    petals.frustumCulled = false;
    const seeds = new InstancedMesh(new SphereGeometry(0.03, 8, 6), seedMaterial, 90);
    const m = new Matrix4();
    for (let i = 0; i < 90; i++) {
      const r = Math.sqrt(i / 90) * 0.24;
      m.makeTranslation(Math.cos(i * GOLDEN) * r, Math.sin(i * GOLDEN) * r, 0.3 - r * r * 2.2);
      seeds.setMatrixAt(i, m);
    }
    head.add(petals, seeds);
    const curve = new CatmullRomCurve3([
      new Vector3(f.x, f.y, f.z - 0.04),
      new Vector3(f.x * 1.04, f.y - 0.7 * f.size, f.z - 0.25),
      new Vector3(f.x * 0.8, -2.4, f.z - 0.1),
    ]);
    const stem = new Mesh(new TubeGeometry(curve, 24, 0.032 * (0.6 + f.size * 0.4), 8), stemMaterial);
    for (const side of [-1, 1]) {
      const leaf = new Mesh(leafGeometry, stemMaterial);
      curve.getPoint(side > 0 ? 0.62 : 0.74, leaf.position);
      leaf.scale.setScalar(0.62 * f.size);
      leaf.rotation.set(-0.35, 0.3 * side, -1.05 * side);
      scene.add(leaf);
      castShadows(leaf);
    }
    scene.add(head, stem);
    castShadows(head);
    castShadows(stem);
    return { ...f, head, mesh: petals };
  });

  const clothUniforms = {
    uTime: { value: 0 }, uGust: { value: 0 }, uLight: { value: new Color() },
  };
  const injection = clothInjection(clothUniforms);
  const clothMaterial = inject(
    new MeshStandardMaterial({ roughness: 0.62, envMapIntensity: 0.5, side: DoubleSide }),
    injection,
  );
  const cloth = new Mesh(new PlaneGeometry(15, 6, 150, 60), clothMaterial);
  cloth.position.set(0, -2.05, -0.6);
  cloth.rotation.x = -1.2;
  cloth.receiveShadow = true;
  cloth.castShadow = true;
  injectShadow(cloth, injection);
  scene.add(cloth);

  const dummy = new Object3D();
  dummy.rotation.order = "ZXY";
  const tint = new Color();

  return {
    scene,
    camera,
    fit: 0.98,
    update(v) {
      const mx = v.px - v.x;
      const trio = [v.colors.a, v.colors.b, v.colors.paper];
      garden.forEach((f) => {
        const breath = Math.sin(v.t * 0.75 + f.phase) * 0.07;
        const open = 0.42 + v.amount * 0.62 + breath + v.energy * 0.12 + v.burst * 0.3 - v.exit * 0.45;
        for (let i = 0; i < f.petals; i++) {
          const t = i / (f.petals - 1);
          const tilt = Math.min(1.72, lerp(0.16, 1.62, Math.pow(t, 0.72)) * open);
          const angle = i * GOLDEN;
          const r = 0.07 + t * 0.2;
          dummy.position.set(-Math.sin(angle) * r, Math.cos(angle) * r, 0.1 - t * 0.16);
          dummy.rotation.set(Math.PI / 2 - tilt, 0, angle);
          const length = lerp(0.34, 1.02, Math.pow(t, 0.6)) * (1 + Math.sin(v.t * 0.9 + i * 0.4) * 0.015);
          dummy.scale.set(length * 1.06, length, length);
          dummy.updateMatrix();
          f.mesh.setMatrixAt(i, dummy.matrix);
          tint.copy(trio[(f.lead + 1) % 3]).lerp(trio[f.lead], Math.min(1, t * 1.9));
          tint.lerp(trio[2], Math.max(0, t - 0.62) * 1.1);
          f.mesh.setColorAt(i, tint);
        }
        f.mesh.instanceMatrix.needsUpdate = true;
        if (f.mesh.instanceColor) f.mesh.instanceColor.needsUpdate = true;
        f.head.rotation.set(
          damp(f.head.rotation.x, -0.32 - v.py * 0.4 + Math.sin(v.t * 0.5 + f.phase) * 0.06, 3, v.dt),
          damp(f.head.rotation.y, mx * 0.6 - f.x * 0.16 + Math.cos(v.t * 0.4 + f.phase) * 0.08, 3, v.dt),
          v.t * 0.03 * (f.lead - 1 || 1) + v.burst * 0.35,
        );
        f.head.scale.setScalar(f.size);
      });
      clothUniforms.uTime.value = v.t;
      clothUniforms.uGust.value = v.energy + v.burst * 1.5;
      clothUniforms.uLight.value.copy(v.colors.ground);
      seedMaterial.color.copy(v.colors.b);
      stemMaterial.color.copy(v.colors.c).lerp(v.colors.ground, 0.22);
      clothMaterial.color.copy(v.colors.c).lerp(v.colors.ground, 0.16);
      scene.position.y = v.exit * 0.5;
    },
  };
};

export default bloom;
