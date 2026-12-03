"use client";

import { Canvas } from "@react-three/fiber";
import type { ComponentProps } from "react";

import { CabinetScene } from "./cabinet-scene";

/**
 * La toile WebGL du cabinet, chargée à part (three.js est lourd) : le texte
 * et les boutons de la section sont déjà là avant elle. Elle apparaît en
 * fondu dès sa première image (classe `hall-canvas-gl` de globals.css).
 *
 * `active` : la scène n'est dessinée que si elle est à l'écran.
 * `still` (mouvement réduit) : on ne dessine que quand quelque chose change.
 */
export function CabinetCanvas({ active, still, ...scene }: ComponentProps<typeof CabinetScene> & { active: boolean }) {
  return (
    <Canvas
      aria-hidden
      frameloop={!active ? "never" : still ? "demand" : "always"}
      dpr={[1, 1.5]}
      camera={{ fov: 42, near: 0.1, far: 90, position: [0, 6, 14] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.domElement.dataset.ready = "";
      }}
      className="hall-canvas-gl"
    >
      <CabinetScene still={still} {...scene} />
    </Canvas>
  );
}
