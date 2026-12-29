"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Director } from "./director";
import { getSite, redraw, setSite, trackPointer } from "./store";

/** Hands every frame to the director, which decides what to draw where. */
function Run() {
  const gl = useThree((s) => s.gl);
  const baked = useThree((s) => s.scene);
  const director = useRef<Director | null>(null);

  // A positive priority switches off the default render.
  useFrame(({ size }, delta) => {
    if (!baked.environment) return;
    if (!director.current) {
      director.current = new Director(gl);
      director.current.environment = baked.environment;
    }
    director.current.frame(delta, size.width, size.height);
    if (getSite().status === "loading" && director.current.isReady(getSite().world)) setSite({ status: "ready" });
  }, 1);

  useEffect(() => {
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    return () => {
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, []);
  return null;
}

export default function StageCanvas() {
  const [small] = useState(() => window.matchMedia("(max-width: 900px), (pointer: coarse)").matches);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, small ? 1.4 : 1.6));

  useEffect(() => trackPointer(), []);

  return (
    <Canvas
      flat
      shadows="variance"
      dpr={dpr}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" }}
      resize={{ scroll: false }}
    >
      <PerformanceMonitor
        // Below 28 fps is real trouble; a steady 30 is just battery saver.
        bounds={() => [28, 55]}
        onDecline={() => setDpr((d) => Math.max(0.8, d - 0.3))}
        flipflops={4}
      />
      {/* Daylight room, drawn in code and baked once: no image download. */}
      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#d8d2ca"]} />
        <Lightformer form="rect" intensity={5} position={[-3, 5, 4]} scale={[5, 3.4, 1]} target={[0, 0, 0]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[6, 1, 2]} scale={[1.2, 6, 1]} target={[0, 0, 0]} color="#fff7ec" />
        <Lightformer form="rect" intensity={1.6} position={[0, 2, 7]} scale={[9, 2.4, 1]} target={[0, 0, 0]} color="#ffffff" />
        <Lightformer form="rect" intensity={0.5} position={[0, -5, 1]} scale={[9, 5, 1]} target={[0, 0, 0]} color="#caa994" />
      </Environment>
      <Run />
    </Canvas>
  );
}
