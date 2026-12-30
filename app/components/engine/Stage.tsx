"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { setSite } from "./store";
import { useSite } from "./useSite";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });

/** If WebGL fails while running, the page falls back to still pictures. */
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    setSite({ status: "fallback" });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** The hidden WebGL canvas that every live window on the page is drawn with. */
export default function Stage() {
  const [start, setStart] = useState(false);
  const status = useSite("status");

  useEffect(() => {
    // Text and layout first; the 3D arrives when the browser has a moment.
    const go = () => {
      if (hasWebGL()) setStart(true);
      else setSite({ status: "fallback" });
    };
    const idle = window.requestIdleCallback?.(go, { timeout: 900 }) ?? window.setTimeout(go, 200);
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(idle);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.stage = status;
  }, [status]);

  return (
    <div className="stage" aria-hidden="true">
      {start && status !== "fallback" && (
        <Boundary>
          <StageCanvas />
        </Boundary>
      )}
    </div>
  );
}
