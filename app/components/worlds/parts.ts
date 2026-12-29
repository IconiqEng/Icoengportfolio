import {
  Color, DynamicDrawUsage, Euler, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial,
  MeshStandardMaterial, Quaternion, RGBADepthPacking, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { getFormation, PART_COUNT, VIEW, type FormationId } from "../engine/formations";
import { createShadowCatcher, createStudio, damp, rand, type WorldFactory } from "../engine/kit";
import { live } from "../engine/store";

/** Parts of the two gears in the "support" formation: [end index, cx, cy, speed]. */
const GEARS: [number, number, number, number][] = [
  [172, -0.65, -0.35, 0.3],
  [294, 1.32, 1.02, (-0.3 * 16) / 11],
];

/** 384 painted wooden blocks that rebuild themselves into whatever is being talked about. */
const parts: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 10.4, key: [-3.5, 5.5, 6], reach: 3.6, map: 1536, fill: 1.1, sun: 2 });
  const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.1);
  const glow = new InstancedBufferAttribute(new Float32Array(PART_COUNT), 1).setUsage(DynamicDrawUsage);
  const tone = new InstancedBufferAttribute(Float32Array.from({ length: PART_COUNT }, (_, i) => rand(i * 3 + 1)), 1);
  geometry.setAttribute("aGlow", glow);
  geometry.setAttribute("aTone", tone);
  const uniforms = {
    uA: { value: new Color() }, uB: { value: new Color() }, uC: { value: new Color() }, uPaper: { value: new Color() },
  };
  const material = new MeshStandardMaterial({ roughness: 0.62, envMapIntensity: 0.55 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow, aTone;\nvarying float vGlow, vTone;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;\nvTone = aTone;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow, vTone;\nuniform vec3 uA, uB, uC, uPaper;")
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 plain = mix(uPaper, uB, step(0.7, vTone));
        plain = mix(plain, uC, step(0.93, vTone));
        diffuseColor.rgb = mix(plain, uA, smoothstep(0.12, 0.5, vGlow));`,
      );
  };
  const blocks = new InstancedMesh(geometry, material, PART_COUNT);
  blocks.customDepthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  blocks.instanceMatrix.setUsage(DynamicDrawUsage);
  blocks.frustumCulled = false;
  blocks.castShadow = true;
  blocks.receiveShadow = true;
  const group = new Group();
  group.add(blocks);
  const wall = createShadowCatcher(20, 0.2);
  wall.mesh.position.z = -2.2;
  scene.add(group, wall.mesh);

  const start = getFormation("scatter");
  const position = start.position.slice();
  const rotation = start.rotation.slice();
  const scale = new Float32Array(PART_COUNT * 3);
  // Uneven rates make the parts arrive as a crowd rather than a block.
  const rates = Float32Array.from({ length: PART_COUNT }, (_, i) => 2.8 + ((i * 37) % 100) / 28);
  const s = {
    matrix: new Matrix4(), inverse: new Matrix4(), p: new Vector3(), q: new Quaternion(), k: new Vector3(),
    euler: new Euler(), origin: new Vector3(), direction: new Vector3(),
  };

  return {
    scene,
    camera,
    fit: 1.02,
    update(v) {
      const id: FormationId = live.formation;
      const target = getFormation(id);
      const [rx, ry, rz] = VIEW[id];
      const ease = (from: number, to: number) => damp(from, to, 3.4, v.dt);
      group.rotation.set(
        ease(group.rotation.x, rx - v.py * 0.25),
        ease(group.rotation.y, ry + Math.sin(v.t * 0.45) * 0.16 + v.px * 0.45),
        ease(group.rotation.z, rz),
      );
      group.scale.setScalar(ease(group.scale.x, 0.86));
      group.updateMatrixWorld();

      // Pointer ray in the blocks' own space.
      s.inverse.copy(group.matrixWorld).invert();
      s.origin.setFromMatrixPosition(camera.matrixWorld);
      s.direction.set(v.px, v.py, 0.5).unproject(camera);
      s.origin.applyMatrix4(s.inverse);
      s.direction.applyMatrix4(s.inverse).sub(s.origin).normalize();
      const { origin: o, direction: d } = s;
      const scan = ((v.t * 0.42) % 1.5) * 5.6 - 3.4;

      for (let i = 0; i < PART_COUNT; i++) {
        const j = i * 3;
        let x = target.position[j];
        let y = target.position[j + 1];
        let z = target.position[j + 2];
        let turn = target.rotation[j + 2];
        let lit = target.glow[i];
        if (id === "support" && i < GEARS[1][0]) {
          const gear = i < GEARS[0][0] ? GEARS[0] : GEARS[1];
          const a = v.t * gear[3];
          const dx = x - gear[1];
          const dy = y - gear[2];
          x = gear[1] + dx * Math.cos(a) - dy * Math.sin(a);
          y = gear[2] + dx * Math.sin(a) + dy * Math.cos(a);
          turn += a;
        } else if (id === "test") {
          const near = Math.exp(-((x - scan) ** 2) * 14);
          lit = Math.max(lit, near);
          z += near * 0.22;
        } else if (id === "scatter") {
          x += Math.sin(v.t * 0.5 + i) * 0.1;
          y += Math.cos(v.t * 0.4 + i * 2) * 0.1;
        }
        if (v.near > 0.01) {
          const ox = x - o.x, oy = y - o.y, oz = z - o.z;
          const along = ox * d.x + oy * d.y + oz * d.z;
          const ax = ox - d.x * along, ay = oy - d.y * along, az = oz - d.z * along;
          const d2 = ax * ax + ay * ay + az * az;
          const push = (Math.exp(-d2 * 3.2) * (0.4 + v.burst * 1.2) * v.near) / (Math.sqrt(d2) + 0.12);
          x += ax * push;
          y += ay * push;
          z += az * push;
        }
        const k = 1 - Math.exp(-rates[i] * v.dt);
        position[j] += (x - position[j]) * k;
        position[j + 1] += (y - position[j + 1]) * k;
        position[j + 2] += (z - position[j + 2]) * k;
        rotation[j] += (target.rotation[j] - rotation[j]) * k;
        rotation[j + 1] += (target.rotation[j + 1] - rotation[j + 1]) * k;
        rotation[j + 2] += (turn - rotation[j + 2]) * k;
        for (let c = 0; c < 3; c++) scale[j + c] += (target.scale[j + c] - scale[j + c]) * k;
        glow.array[i] += (lit - glow.array[i]) * k;
        s.p.fromArray(position, j);
        s.k.fromArray(scale, j);
        s.q.setFromEuler(s.euler.set(rotation[j], rotation[j + 1], rotation[j + 2]));
        blocks.setMatrixAt(i, s.matrix.compose(s.p, s.q, s.k));
      }
      blocks.instanceMatrix.needsUpdate = true;
      glow.needsUpdate = true;
      uniforms.uA.value.copy(v.colors.a);
      uniforms.uB.value.copy(v.colors.b);
      uniforms.uC.value.copy(v.colors.c);
      uniforms.uPaper.value.copy(v.colors.paper);
      wall.material.color.copy(v.colors.ink);
    },
  };
};

export default parts;
