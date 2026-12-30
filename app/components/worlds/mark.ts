import { ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial } from "three";
import { getMarkShapes } from "../engine/formations";
import { createShadowCatcher, createStudio, damp, type WorldFactory } from "../engine/kit";
import { live } from "../engine/store";

/** Where each piece waits before it is locked in: x, y, z, tilt. */
const LOOSE: [number, number, number, number][] = [
  [-0.62, 0.5, 0.7, 0.55],
  [0.6, 0.36, -0.3, -0.4],
  [-0.52, -0.46, -0.2, -0.5],
  [0.56, -0.4, 0.8, 0.45],
];

/** The IconiqEng mark in four pieces. Each answer in the form locks one in place. */
const mark: WorldFactory = () => {
  const { scene, camera } = createStudio({ distance: 11.5, reach: 3, fill: 1.1, sun: 2 });
  const group = new Group();
  const pieces = getMarkShapes().map(({ shape }, i) => {
    const material = new MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.7 });
    const mesh = new Mesh(
      new ExtrudeGeometry(shape, {
        depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.03, bevelSegments: 5, curveSegments: 20,
      }).translate(0, 0, -0.25),
      material,
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const l = LOOSE[i];
    mesh.position.set(l[0] * 3, l[1] * 3, l[2]);
    group.add(mesh);
    return { mesh, material };
  });
  const wall = createShadowCatcher(16, 0.22);
  wall.mesh.position.z = -1.3;
  scene.add(group, wall.mesh);

  return {
    scene,
    camera,
    fit: 0.8,
    update(v) {
      const complete = live.locked.every(Boolean);
      group.rotation.x = damp(group.rotation.x, -v.py * 0.3, 4, v.dt);
      group.rotation.y = damp(group.rotation.y, v.px * 0.5 + Math.sin(v.t * 0.6) * (complete ? 0.42 : 0.2), 4, v.dt);
      pieces.forEach(({ mesh, material }, i) => {
        const home = live.locked[i];
        const l = LOOSE[i];
        const bob = home ? 0 : Math.sin(v.t * 0.9 + i * 1.7) * 0.08;
        const ease = (from: number, to: number) => damp(from, to, 5, v.dt);
        mesh.position.set(
          ease(mesh.position.x, home ? 0 : l[0]),
          ease(mesh.position.y, home ? 0 : l[1] + bob),
          ease(mesh.position.z, home ? 0 : l[2]),
        );
        mesh.rotation.x = ease(mesh.rotation.x, home ? 0 : l[3] * 0.6);
        mesh.rotation.y = ease(mesh.rotation.y, home ? 0 : l[3]);
        material.color.copy([v.colors.a, v.colors.b, v.colors.c, v.colors.paper][i]);
      });
      wall.material.color.copy(v.colors.ink);
    },
  };
};

export default mark;
