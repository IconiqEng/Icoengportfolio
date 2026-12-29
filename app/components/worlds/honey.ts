import { Color, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4 } from "three";
import { damp, type WorldFactory } from "../engine/kit";

const DROPS = 8;
/** Half the height of the picture, in world units. */
const REACH = 1.85;

/** Radius, orbit width, orbit height, speed, phase. */
const orbits: [number, number, number, number, number][] = [
  [0.4, 0, 0, 0, 0], // follows the pointer
  [0.78, 0.35, 0.22, 0.31, 0],
  [0.6, 0.85, 0.62, 0.27, 1.9],
  [0.5, 0.95, 0.8, 0.23, 3.7],
  [0.42, 1.15, 0.7, 0.34, 5.1],
  [0.34, 0.8, 1.15, 0.29, 2.6],
  [0.26, 1.3, 1.05, 0.37, 0.8],
  [0.2, 1.35, 1.25, 0.41, 4.4],
];

const fragmentShader = /* glsl */ `
#define DROPS ${DROPS}
varying vec2 vUv;
uniform vec4 uDrops[DROPS];
uniform vec3 uA, uB, uC, uPaper, uGround;
uniform vec2 uShift;
uniform float uAspect, uZoom, uBlend, uTime, uPixels, uRipple;

float drops(vec3 p) {
  float d = 100.0;
  for (int i = 0; i < DROPS; i++) {
    float s = length(p - uDrops[i].xyz) - uDrops[i].w;
    float h = max(uBlend - abs(d - s), 0.0) / uBlend;
    d = min(d, s) - h * h * uBlend * 0.25;
  }
  return d;
}

float map(vec3 p) {
  float skin = sin(p.x * 2.7 + uTime * 0.9) * sin(p.y * 3.1 - uTime * 0.7) * sin(p.z * 2.9 + uTime * 0.5);
  return drops(p) + skin * uRipple;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.012, -0.012);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

/** Colours bleed into each other where drops merge. */
vec3 tint(vec3 p) {
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < DROPS; i++) {
    float w = exp(-5.5 * (length(p - uDrops[i].xyz) - uDrops[i].w));
    int k = i % 4;
    vec3 c = k == 0 ? uPaper : k == 1 ? uA : k == 2 ? uB : (i == 3 ? uA : uC);
    sum += c * w;
    total += w;
  }
  return sum / total;
}

/** A bright room: one big window above, a tall one to the side. */
float studio(vec3 r) {
  float window = smoothstep(0.52, 0.6, r.y) * smoothstep(0.62, 0.5, abs(r.x + 0.18)) * smoothstep(-0.2, 0.0, r.z);
  float bar = smoothstep(0.015, 0.0, abs(r.x + 0.18) - 0.008) + smoothstep(0.015, 0.0, abs(r.y - 0.76) - 0.006);
  float strip = smoothstep(0.07, 0.02, abs(r.x - 0.8)) * smoothstep(0.6, 0.35, abs(r.y + 0.05));
  return window * (1.0 - 0.75 * clamp(bar, 0.0, 1.0)) + strip * 0.55;
}

void main() {
  vec2 p = (vUv * 2.0 - 1.0 - uShift) * vec2(uAspect, 1.0) * ${REACH} / uZoom;
  float pixel = 2.0 * ${REACH} / (uZoom * uPixels);
  vec3 ro = vec3(0.0, 0.0, 9.0);
  vec3 rd = normalize(vec3(p, 0.0) - ro);

  // Skip rays that cannot reach any drop.
  float nearest = 100.0;
  for (int i = 0; i < DROPS; i++) nearest = min(nearest, length(p - uDrops[i].xy) - uDrops[i].w);

  float cover = 0.0;
  vec3 hit = vec3(0.0);
  if (nearest < uBlend * 0.6 + 0.12) {
    float t = 6.9, closest = 100.0;
    for (int i = 0; i < 56; i++) {
      vec3 q = ro + rd * t;
      float d = map(q);
      if (d < closest) { closest = d; hit = q; }
      if (d < 0.0007 || t > 11.2) break;
      t += d * 0.9;
    }
    cover = 1.0 - smoothstep(0.0, pixel * 1.6 + 0.002, closest);
  }

  // Soft shadow on the wall behind.
  float shade = smoothstep(0.75, -0.55, drops(vec3(p + vec2(-0.32, 0.5), -0.25))) * 0.34;
  vec3 shadow = uGround * mix(vec3(0.62, 0.42, 0.3), vec3(0.4), 0.25);

  vec3 color = shadow;
  if (cover > 0.0) {
    vec3 n = normalAt(hit);
    vec3 base = tint(hit);
    vec3 key = normalize(vec3(-0.45, 0.85, 0.6));
    float wrap = clamp(dot(n, key) * 0.55 + 0.45, 0.0, 1.0);
    float rim = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
    vec3 r = reflect(rd, n);
    // Light passes through: shaded sides turn richer instead of grey.
    vec3 deep = base * mix(base, uC, 0.07);
    color = mix(deep, base * 0.99, smoothstep(0.1, 0.95, wrap));
    color += uGround * base * 0.35 * clamp(-n.y * 0.7 + 0.1, 0.0, 1.0);
    color = mix(color, color * 0.5 + uGround * 0.55, rim * 0.6);
    color += studio(r) * (0.4 + 0.4 * rim);
    color += pow(clamp(dot(r, key), 0.0, 1.0), 40.0) * 0.18;
  }
  float alpha = cover + (1.0 - cover) * shade;
  gl_FragColor = vec4(mix(shadow, color, alpha > 0.0 ? cover / alpha : 0.0), alpha);
  #include <colorspace_fragment>
}`;

const honey: WorldFactory = () => {
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 10);
  const drops = Array.from({ length: DROPS }, () => new Vector4());
  const uniforms = {
    uDrops: { value: drops },
    uA: { value: new Color() }, uB: { value: new Color() }, uC: { value: new Color() },
    uPaper: { value: new Color() }, uGround: { value: new Color() },
    uShift: { value: new Vector2() },
    uAspect: { value: 1 }, uZoom: { value: 1 }, uBlend: { value: 0.6 }, uTime: { value: 0 },
    uPixels: { value: 800 }, uRipple: { value: 0.03 },
  };
  const quad = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  quad.frustumCulled = false;
  scene.add(quad);

  return {
    scene,
    camera,
    update(v) {
      const zoom = v.zoom * Math.min(1, v.aspect / 0.95);
      const wide = Math.min(1.5, Math.max(1, v.aspect * 0.95));
      // The pointer in the liquid's own space.
      const mx = (((v.px - v.x) * v.aspect) / zoom) * REACH;
      const my = ((v.py - v.y) / zoom) * REACH;
      const splash = Math.sin(v.burst * Math.PI) * 0.75;
      drops.forEach((drop, i) => {
        const [r, w, h, speed, phase] = orbits[i];
        if (i === 0) {
          const rate = 9 * v.near + 1;
          drop.x = damp(drop.x, v.near > 0.05 ? mx : Math.sin(v.t * 0.4) * 0.8, rate, v.dt);
          drop.y = damp(drop.y, v.near > 0.05 ? my : Math.cos(v.t * 0.33) * 0.8, rate, v.dt);
          drop.z = 0.25;
          drop.w = r * (0.85 + v.energy * 0.35 + v.burst * 0.2);
          return;
        }
        const a = v.t * speed * 1.5 + phase;
        const spread = 1 + v.energy * 0.12 + splash * (0.5 + (i % 3) * 0.3) + v.exit * 0.9;
        let x = Math.cos(a) * w * spread * wide;
        let y = Math.sin(a * 1.27 + phase) * h * spread;
        // Everything leans a little towards the pointer.
        x += (mx - x) * 0.13 * v.near;
        y += (my - y) * 0.13 * v.near;
        drop.set(x, y + v.exit * 0.6, Math.sin(a * 0.8) * 0.35, r * (1 + Math.sin(v.t * 0.9 + i) * 0.05));
      });
      uniforms.uBlend.value = 0.18 + v.amount * 0.95;
      uniforms.uRipple.value = 0.028 + v.energy * 0.02 + v.burst * 0.07;
      uniforms.uTime.value = v.t * 1.6;
      uniforms.uAspect.value = v.aspect;
      uniforms.uZoom.value = zoom;
      uniforms.uShift.value.set(v.x, v.y);
      uniforms.uPixels.value = v.pixels;
      uniforms.uA.value.copy(v.colors.a);
      uniforms.uB.value.copy(v.colors.b);
      uniforms.uC.value.copy(v.colors.c);
      uniforms.uPaper.value.copy(v.colors.paper);
      uniforms.uGround.value.copy(v.colors.ground);
    },
  };
};

export default honey;
