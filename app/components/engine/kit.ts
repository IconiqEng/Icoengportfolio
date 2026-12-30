import {
  BufferGeometry, Color, DirectionalLight, HemisphereLight, MathUtils, Mesh, MeshDepthMaterial, PerspectiveCamera,
  PlaneGeometry, RGBADepthPacking, Scene, ShadowMaterial, type IUniform, type Material, type Object3D,
} from "three";

export const { damp, lerp, clamp, smoothstep } = MathUtils;
export const TAU = Math.PI * 2;

/** What a world knows about the window it is being drawn into. */
export interface View {
  /** Seconds since the last frame, already capped. */
  dt: number;
  /** World time; slows, speeds up and stops with the site's motion setting. */
  t: number;
  /** Smoothed pointer inside this window, -1..1 with y up. */
  px: number;
  py: number;
  /** 0..1, how much the pointer is present. */
  near: number;
  /** 0..1, rises while hovered. */
  energy: number;
  /** 1 at the moment of a press, then fades. */
  burst: number;
  /** Counts presses, for worlds that step through states. */
  presses: number;
  /** 0..1 as the hero scrolls away. */
  exit: number;
  /** 0..1 playground slider. */
  amount: number;
  aspect: number;
  /** Composition: offset in half-windows, and scale. */
  x: number;
  y: number;
  zoom: number;
  /** Height of the window in device pixels. */
  pixels: number;
  colors: { ground: Color; ink: Color; paper: Color; a: Color; b: Color; c: Color };
}

export interface WorldInstance {
  scene: Scene;
  camera: PerspectiveCamera;
  update(view: View): void;
  /** Pictures the scene should not be shown without. */
  ready?: Promise<unknown>;
  /** Narrowest aspect ratio the object fits in at zoom 1. */
  fit?: number;
}

export type WorldFactory = () => WorldInstance;

/** Deterministic noise, so every visit starts from the same arrangement. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Daylight studio: soft sky fill and one key light with a soft shadow. */
export function createStudio({ fov = 30, distance = 9, key = [-3.5, 6, 5], reach = 4, map = 1024, fill = 0.9, sun = 2.1 } = {}) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 80);
  camera.position.set(0, 0, distance);
  const sky = new HemisphereLight("#ffffff", "#e9d9c8", fill * 0.62);
  const light = new DirectionalLight("#fff4e6", sun * 0.78);
  light.position.set(key[0], key[1], key[2]);
  light.castShadow = true;
  light.shadow.mapSize.set(map, map);
  light.shadow.radius = 7;
  light.shadow.blurSamples = 12;
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.03;
  Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 24 });
  scene.add(sky, light, light.target);
  return { scene, camera, light, sky };
}

/** Invisible wall or floor that only shows shadows, so the page colour comes through. */
export function createShadowCatcher(size: number, opacity = 0.22) {
  const material = new ShadowMaterial({ opacity });
  const mesh = new Mesh(new PlaneGeometry(size, size), material);
  mesh.receiveShadow = true;
  return { mesh, material };
}

interface Injection {
  uniforms: Record<string, IUniform>;
  /** Declarations and functions for the vertex shader. */
  head: string;
  /** Must assign `transformed` and, if `normal` is true, `objectNormal`. */
  body: string;
  fragmentHead?: string;
  /** Runs after the base colour is known; may edit `diffuseColor`. */
  color?: string;
}

/** Bends a stock three.js material with custom vertex motion, keeping its lighting. */
export function inject<M extends Material>(material: M, { uniforms, head, body, fragmentHead = "", color = "" }: Injection): M {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    const start = `vec3 transformed = vec3(position);\n${body}`;
    // Depth materials have no normal of their own, so the motion goes in first.
    const depthOnly = shader.vertexShader.includes("vHighPrecisionZW");
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${head}`)
      .replace("#include <begin_vertex>", "");
    shader.vertexShader = depthOnly
      ? shader.vertexShader.replace("void main() {", `void main() {\nvec3 objectNormal = vec3(normal);\n${start}`)
      : shader.vertexShader.replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${start}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${fragmentHead}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${color}`);
  };
  material.customProgramCacheKey = () => head + body + color;
  return material;
}

/** Gives a mesh the same vertex motion in its shadow. */
export function injectShadow(mesh: Mesh, injection: Injection) {
  mesh.customDepthMaterial = inject(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), {
    ...injection,
    fragmentHead: "",
    color: "",
  });
}

export function castShadows(root: Object3D, receive = true) {
  root.traverse((o) => {
    if ((o as Mesh<BufferGeometry>).isMesh) {
      o.castShadow = true;
      o.receiveShadow = receive;
    }
  });
}
