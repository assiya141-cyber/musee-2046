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

/**
 * The hall's materials, made once, in DESIGN1's dark gallery: charcoal and
 * ink surfaces, bronze (#c99a5b) for the metal that catches the light,
 * graphite steel; the light comes from the pieces and a few warm lines.
 */
let made: ReturnType<typeof make> | null = null;

function make() {
  return {
    /** Dark bronze metal of the frames, pillars and balcony fronts (DESIGN1: bronze is light on objects). */
    champagne: new THREE.MeshStandardMaterial({ color: "#5b4630", metalness: 0.9, roughness: 0.38, envMapIntensity: 0.55, side: THREE.DoubleSide }),
    /** Near-black satin wall panels: the gallery's black. */
    wall: new THREE.MeshStandardMaterial({ color: "#141312", metalness: 0.4, roughness: 0.55, envMapIntensity: 0.35, side: THREE.BackSide }),
    /** The balcony slabs' undersides and ceilings. */
    slab: new THREE.MeshStandardMaterial({ color: "#1a1918", metalness: 0.3, roughness: 0.6, envMapIntensity: 0.35, side: THREE.DoubleSide }),
    /** Dark graphite steel of the dome. */
    steel: new THREE.MeshStandardMaterial({ color: "#2a2a2d", metalness: 0.85, roughness: 0.4, envMapIntensity: 0.5 }),
    /** Dark glass of the signs. */
    signGlass: new THREE.MeshStandardMaterial({ color: "#050505", metalness: 0.5, roughness: 0.14, envMapIntensity: 0.9 }),
    /** Architectural light lines: Bronze Light (#c99a5b). */
    warmLight: new THREE.MeshBasicMaterial({ color: light("#c99a5b", 2.0) }),
    /** Softer bronze light (wide strips, picture rims). */
    warmSoft: new THREE.MeshBasicMaterial({ color: light("#c99a5b", 1.15) }),
    /** Glass balustrades and the dome's panes. */
    glass: new THREE.MeshBasicMaterial({ color: "#d0d4dc", transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }),
    /** Dark planters. */
    planter: new THREE.MeshStandardMaterial({ color: "#1d1d1f", metalness: 0.4, roughness: 0.45 }),
    /** People: dark silhouettes, only a faint rim from the room's reflections. */
    person: new THREE.MeshStandardMaterial({ color: "#0a0a0a", metalness: 0.2, roughness: 0.7, envMapIntensity: 0.6 }),
  };
}

export function materials() {
  made ??= make();
  return made;
}
