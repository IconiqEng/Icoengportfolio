import {
  CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, Shape, SphereGeometry, SRGBColorSpace,
  TextureLoader, type BufferGeometry, type Material, type Texture,
} from "three";
import { castShadows, createShadowCatcher, createStudio, damp, type WorldFactory } from "../engine/kit";
import { redraw } from "../engine/store";

/** Straight part of the arch, below the curve. */
const LEGS = 0.95;

/** A flat band standing on two legs. */
function arch(outer: number, inner: number, depth: number) {
  const shape = new Shape();
  shape.moveTo(outer, 0).lineTo(outer, LEGS);
  shape.absarc(0, LEGS, outer, 0, Math.PI, false);
  shape.lineTo(-outer, 0).lineTo(-inner, 0).lineTo(-inner, LEGS);
  shape.absarc(0, LEGS, inner, Math.PI, 0, true);
  shape.lineTo(inner, 0).closePath();
  return new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 72,
  }).translate(0, 0, -depth / 2);
}

function rounded(width: number, height: number, radius: number) {
  const w = width / 2;
  const h = height / 2;
  const shape = new Shape();
  shape.moveTo(-w + radius, -h).lineTo(w - radius, -h);
  shape.absarc(w - radius, -h + radius, radius, -Math.PI / 2, 0, false);
  shape.absarc(w - radius, h - radius, radius, 0, Math.PI / 2, false);
  shape.absarc(-w + radius, h - radius, radius, Math.PI / 2, Math.PI, false);
  shape.absarc(-w + radius, -h + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Stretches a flat face's texture over its whole outline. */
function spread(geometry: BufferGeometry, width: number, height: number) {
  const position = geometry.getAttribute("position");
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  return geometry;
}

interface TabletSpec {
  src: string;
  width: number;
  height: number;
  radius: number;
  x: number;
  y: number;
  z: number;
  turn: number;
  /** Follows the cursor more the nearer it stands. */
  reach: number;
}

const tablets: TabletSpec[] = [
  { src: "/work/school-tile.webp", width: 2.2, height: 1.375, radius: 0.13, x: -0.62, y: 0.6, z: 0.6, turn: 0.3, reach: 0.06 },
  { src: "/work/gym-tile.webp", width: 2.8, height: 1.75, radius: 0.16, x: 0.28, y: -0.86, z: 1.35, turn: -0.2, reach: 0.12 },
  { src: "/work/salon-phone.webp", width: 0.86, height: 1.86, radius: 0.16, x: 1.95, y: -0.8, z: 1.95, turn: -0.42, reach: 0.2 },
];

const FLOOR = -1.8;
const RADIUS = 2.36;

/**
 * The opening still life: three real projects on ceramic tablets, set against
 * an arch, with one ball rolling forward along the top of it. It starts exactly
 * as its still picture shows it, so the change to live 3D goes unnoticed.
 */
const atelier: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 12.6, fov: 27, key: [-4, 6.5, 6], reach: 4, map: 1536, fill: 0.8, sun: 1.7 });
  camera.position.y = 0.85;
  camera.lookAt(0, 0.02, 0);

  const clay = (roughness = 0.62) => new MeshPhysicalMaterial({ roughness, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.55 });
  const olive = clay();
  const sage = clay();
  const cream = clay();
  const coral = clay(0.4);
  const brown = clay(0.7);
  const stage = new Group();
  const add = (geometry: BufferGeometry, material: Material, parent: Group = stage) => {
    const mesh = new Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  const bands = [
    { mesh: add(arch(RADIUS, 1.92, 0.62), olive) },
    { mesh: add(arch(1.82, 1.42, 0.5), sage) },
    { mesh: add(arch(1.32, 0.96, 0.38), cream) },
  ];
  const plinth = add(new ExtrudeGeometry(rounded(5.7, 2.9, 1.45), {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 40,
  }).rotateX(-Math.PI / 2), cream);
  plinth.position.set(0.1, FLOOR - 0.24, 0.75);
  const ball = add(new SphereGeometry(0.31, 48, 32), coral);
  const drum = add(new CylinderGeometry(0.24, 0.24, 0.46, 48), brown);
  drum.position.set(-2.12, FLOOR + 0.18, 1.3);
  const dome = add(new SphereGeometry(0.36, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), sage);
  dome.position.set(-1.62, FLOOR - 0.04, 1.9);

  const loader = new TextureLoader();
  const paint = (material: MeshPhysicalMaterial, texture: Texture) => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    material.map = texture;
    material.emissiveMap = texture;
    material.emissive.set("#ffffff");
    material.emissiveIntensity = 0.62;
    material.color.set("#b5b5b5");
    material.needsUpdate = true;
    redraw();
  };
  const pictures: Promise<void>[] = [];
  const boards = tablets.map((spec) => {
    const group = new Group();
    add(new ExtrudeGeometry(rounded(spec.width + 0.12, spec.height + 0.12, spec.radius + 0.05), {
      depth: 0.1, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 4, curveSegments: 16,
    }).translate(0, 0, -0.14), cream, group);
    const face = new MeshPhysicalMaterial({ color: "#d9cdb6", roughness: 0.5, envMapIntensity: 0.25 });
    const { width, height, radius } = spec;
    const screen = add(spread(new ExtrudeGeometry(rounded(width, height, radius), { depth: 0.012, bevelEnabled: false, curveSegments: 16 }), width, height), face, group);
    screen.position.z = 0.001;
    pictures.push(loader.loadAsync(spec.src).then((texture) => paint(face, texture)));
    stage.add(group);
    return { spec, group };
  });

  castShadows(stage);
  scene.add(stage);
  const floor = createShadowCatcher(30, 0.16);
  floor.mesh.rotation.x = -Math.PI / 2;
  floor.mesh.position.y = FLOOR - 0.3;
  scene.add(floor.mesh);

  stage.rotation.set(0.05, -0.1, 0);
  let hop = 0;

  return {
    scene,
    camera,
    fit: 1.12,
    ready: Promise.allSettled(pictures),
    update(v) {
      stage.rotation.y = damp(stage.rotation.y, -0.1 + v.px * 0.24 + v.exit * 0.5, 4, v.dt);
      stage.rotation.x = damp(stage.rotation.x, 0.05 - v.py * 0.07, 4, v.dt);
      stage.position.y = v.exit * 0.7;
      hop = damp(hop, v.burst, 6, v.dt);

      bands.forEach(({ mesh }, i) => {
        mesh.position.set(0, FLOOR + 0.02, -0.55 + i * 0.12 + v.exit * i * 0.35);
        mesh.rotation.y = v.px * 0.05 * (i + 1) + hop * 0.22 * (i % 2 ? -1 : 1);
      });

      // Always moving forward: up one side of the arch, over the top and down the other.
      const angle = Math.PI * (0.62 - 0.2 * Math.sin(v.t * 0.32 + 1.45)) - v.exit * 1.1;
      const radius = RADIUS + 0.05 + 0.31;
      ball.position.set(
        Math.cos(angle) * radius,
        FLOOR + LEGS + Math.sin(angle) * radius + Math.sin(Math.min(1, hop) * Math.PI) * 0.35,
        -0.55,
      );

      boards.forEach(({ spec, group }, i) => {
        const float = Math.sin(v.t * 0.55 + i * 2.1) * (i === 0 ? 0.06 : 0.012);
        group.position.set(
          spec.x + v.px * spec.reach,
          spec.y + float + v.exit * (0.35 + i * 0.3),
          spec.z + v.exit * i * 0.4,
        );
        group.rotation.set(-0.04, spec.turn + v.px * 0.1, 0);
      });

      // Held back a little, or the daylight washes them out.
      olive.color.copy(v.colors.c);
      sage.color.copy(v.colors.b).multiplyScalar(0.84);
      cream.color.copy(v.colors.ground).multiplyScalar(0.86);
      coral.color.copy(v.colors.a).multiplyScalar(0.9);
      brown.color.copy(v.colors.ink);
      floor.material.color.copy(v.colors.ink);
    },
  };
};

export default atelier;
