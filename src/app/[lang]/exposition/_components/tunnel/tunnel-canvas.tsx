"use client";

import { Canvas } from "@react-three/fiber";
import type { ComponentProps } from "react";

import { TunnelScene } from "./tunnel-scene";

/**
 * La toile WebGL du tunnel, chargée à part (three.js est lourd) : le titre et
 * les boutons de la page sont déjà là avant elle. Fond transparent : la scène
 * se fond dans le fond de la page. Elle apparaît en fondu dès sa première
 * image (classe `hall-canvas-gl` de globals.css), comme le cabinet.
 *
 * `active` : la scène n'est dessinée que si elle est à l'écran.
 * `still` (mouvement réduit) : on ne dessine que quand quelque chose change.
 */
export function TunnelCanvas({ active, still, ...scene }: ComponentProps<typeof TunnelScene> & { active: boolean }) {
  return (
    <Canvas
      aria-hidden
      frameloop={!active ? "never" : still ? "demand" : "always"}
      dpr={[1, 1.5]}
      camera={{ fov: 50, near: 0.1, far: 80, position: [0, 2.1, 5.5] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.dataset.ready = "";
      }}
      className="hall-canvas-gl pointer-events-none"
    >
      <TunnelScene still={still} {...scene} />
    </Canvas>
  );
}
