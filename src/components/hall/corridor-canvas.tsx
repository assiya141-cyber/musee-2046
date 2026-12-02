"use client";

import { Canvas } from "@react-three/fiber";
import type { ComponentProps } from "react";

import { CorridorScene } from "./corridor-scene";

/**
 * The corridor's WebGL canvas, loaded on its own (three.js is heavy): the
 * hall's text and buttons are on the page before it arrives. It fades in
 * once it has drawn its first frame.
 */
export function CorridorCanvas(props: ComponentProps<typeof CorridorScene>) {
  return (
    <Canvas
      aria-hidden
      frameloop="always"
      dpr={[1, 1.75]}
      camera={{ fov: 56, near: 0.1, far: 4000, position: [0, 1.6, 2.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.dataset.ready = "";
      }}
      className="hall-canvas-gl"
    >
      <CorridorScene {...props} />
    </Canvas>
  );
}
