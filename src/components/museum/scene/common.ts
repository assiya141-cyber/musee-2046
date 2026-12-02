import * as THREE from "three";

import type { Bay } from "../room-frame";
import { WALL_R } from "../room-frame";

/** A small seeded random, so the hall is the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const DEG = Math.PI / 180;

/** Position and turn that put a display's local frame (u across, v up, w towards the hall) in the world. */
export function bayTransform(bay: Bay) {
  const a = bay.angle * DEG;
  return {
    position: [WALL_R * Math.sin(a), 0, -WALL_R * Math.cos(a)] as [number, number, number],
    rotation: [0, -a, 0] as [number, number, number],
  };
}

/**
 * Light: colours above 1 so the glow pass (when on) catches them; tone
 * mapping brings them back to a warm white on screen.
 */
export function light(hex: string, strength: number) {
  return new THREE.Color(hex).multiplyScalar(strength);
}

/** The hall's materials, made once. */
let made: ReturnType<typeof make> | null = null;

function make() {
  return {
    /** Champagne metal of the frames, pillars and balcony fronts. */
    champagne: new THREE.MeshStandardMaterial({ color: "#c4ad86", metalness: 0.85, roughness: 0.32, envMapIntensity: 0.75, side: THREE.DoubleSide }),
    /** Satin wall panels, a little darker. */
    wall: new THREE.MeshStandardMaterial({ color: "#5d5850", metalness: 0.55, roughness: 0.4, envMapIntensity: 0.6, side: THREE.BackSide }),
    /** The balcony slabs' undersides and ceilings. */
    slab: new THREE.MeshStandardMaterial({ color: "#7d7466", metalness: 0.35, roughness: 0.5, envMapIntensity: 0.6, side: THREE.DoubleSide }),
    /** Light steel of the dome. */
    steel: new THREE.MeshStandardMaterial({ color: "#aab5cc", metalness: 0.9, roughness: 0.32, envMapIntensity: 1 }),
    /** Dark glass of the signs. */
    signGlass: new THREE.MeshStandardMaterial({ color: "#05070d", metalness: 0.5, roughness: 0.14, envMapIntensity: 0.9 }),
    /** Warm architectural light lines. */
    warmLight: new THREE.MeshBasicMaterial({ color: light("#ffd6a0", 2.6) }),
    /** Softer warm light (wide strips). */
    warmSoft: new THREE.MeshBasicMaterial({ color: light("#ffcf96", 1.4) }),
    /** Glass balustrades and the dome's panes. */
    glass: new THREE.MeshBasicMaterial({ color: "#bcd0ff", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
    /** Dark planters. */
    planter: new THREE.MeshStandardMaterial({ color: "#2b2a2a", metalness: 0.4, roughness: 0.45 }),
    /** People: dark silhouettes, only a faint rim from the room's reflections. */
    person: new THREE.MeshStandardMaterial({ color: "#0b0e15", metalness: 0.2, roughness: 0.7, envMapIntensity: 0.6 }),
  };
}

export function materials() {
  made ??= make();
  return made;
}
