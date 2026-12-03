"use client";

import { Canvas, extend } from "@react-three/fiber";
import type { RefObject } from "react";
import * as THREE from "three";

import { NovaModel, type NovaCue } from "./nova-model";

extend(THREE as unknown as Parameters<typeof extend>[0]);

/**
 * NOVA's own small canvas, apart from the hall's: she lives and moves all
 * the time, while the hall draws only when it changes. Transparent, so the
 * hall shows around her. Under reduced motion it draws on demand only.
 */
export default function NovaCanvas({
  cue,
  reduced,
  register,
}: {
  cue: RefObject<NovaCue>;
  reduced: boolean;
  register: (draw: (() => void) | undefined) => void;
}) {
  return (
    <Canvas
      aria-hidden
      frameloop={reduced ? "demand" : "always"}
      dpr={[1, 2]}
      camera={{ fov: 25, position: [0, 0.02, 5.8], near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <NovaModel cue={cue} reduced={reduced} register={register} />
    </Canvas>
  );
}
