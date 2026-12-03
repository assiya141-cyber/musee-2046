"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

import { seeded } from "@/components/museum/scene/common";

/**
 * L'ambiance commune des scènes 3D de nos pages (le cabinet de la Collection
 * insolite, le tunnel du temps de l'Exposition éphémère) : le ruban doré qui
 * ondule, la poussière lumineuse, et le réglage de la finesse de l'image.
 *
 * Ce fichier n'est importé que par les scènes (chargées à part, avec three.js).
 * `still` (mouvement réduit) : le ruban et la poussière sont figés.
 */

/** Un fin ruban doré qui ondule (figé avec le mouvement réduit). */
const ribbonShader = {
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPhase;
    varying float vAlpha;
    void main() {
      vec3 p = position;
      float x = p.x;
      p.y += sin(x * 0.7 + uTime * 0.35 + uPhase) * 0.32 + sin(x * 1.7 - uTime * 0.22 + uPhase) * 0.1;
      p.z += cos(x * 0.5 + uTime * 0.2 + uPhase) * 0.45;
      // Le ruban s'éteint à ses deux bouts.
      vAlpha = smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      gl_FragColor = vec4(uColor, vAlpha * uOpacity);
    }
  `,
};

/** La poussière lumineuse : de petits grains qui montent lentement. */
const dustShader = {
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPixel;
    attribute float aSeed;
    varying float vGlow;
    void main() {
      vec3 p = position;
      p.y = mod(p.y + uTime * (0.04 + aSeed * 0.05), 4.2);
      p.x += sin(uTime * 0.25 + aSeed * 6.28) * 0.12;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = (1.5 + aSeed * 2.0) * uPixel * (6.0 / -mv.z);
      // Les grains naissent et s'éteignent en douceur, en bas et en haut.
      vGlow = smoothstep(0.0, 0.6, p.y) * smoothstep(4.2, 3.2, p.y) * (0.6 + 0.4 * sin(uTime * 0.8 + aSeed * 20.0));
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    varying float vGlow;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vGlow * 0.55);
    }
  `,
};

/** Change une valeur d'un matériau, image par image (jamais pendant le rendu React). */
export function setUniform(mat: THREE.ShaderMaterial, name: string, value: number) {
  mat.uniforms[name].value = value;
}

type Vec3 = [number, number, number];

/**
 * Le ruban doré. Par défaut : celui du cabinet (9 m de long, derrière la pièce
 * principale). Le ruban ondule le long de son axe x local.
 */
export function Ribbon({
  still,
  phase,
  y,
  opacity,
  color,
  x = 0,
  z = -1.7,
  length = 9,
  rotation = [0, 0, 0.08],
}: {
  still: boolean;
  phase: number;
  y: number;
  opacity: number;
  color: string;
  x?: number;
  z?: number;
  length?: number;
  rotation?: Vec3;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...ribbonShader,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: phase },
          uOpacity: { value: opacity },
          uColor: { value: new THREE.Color(color) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [phase, opacity, color],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((state) => {
    if (!still) setUniform(mat, "uTime", state.clock.elapsedTime);
  });
  // Assez de segments pour que l'ondulation reste souple, même sur un long ruban.
  const segments = Math.round(Math.max(220, length * 24));
  return (
    <mesh position={[x, y, z]} rotation={rotation} material={mat} frustumCulled={false}>
      <planeGeometry args={[length, 0.035, segments, 1]} />
    </mesh>
  );
}

/**
 * La poussière lumineuse, dans une boîte : `width` de large (centrée sur x = 0),
 * 4,2 m de haut, de `zStart` à `zStart + depth`. Par défaut : celle du cabinet.
 */
export function Dust({
  still,
  count = 180,
  width = 6,
  depth = 4.5,
  zStart = -3,
}: {
  still: boolean;
  count?: number;
  width?: number;
  depth?: number;
  zStart?: number;
}) {
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => {
    const rand = seeded(2046);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * width;
      pos[i * 3 + 1] = rand() * 4.2;
      pos[i * 3 + 2] = zStart + rand() * depth;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count, width, depth, zStart]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...dustShader,
        uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color("#c99a5b") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      mat.dispose();
    },
    [geometry, mat],
  );
  useFrame((state) => {
    setUniform(mat, "uPixel", dpr);
    if (!still) setUniform(mat, "uTime", state.clock.elapsedTime);
  });
  return <points geometry={geometry} material={mat} frustumCulled={false} />;
}

/** Baisse la finesse de l'image si l'appareil peine (téléphones modestes). */
export function Quality() {
  const setDpr = useThree((s) => s.setDpr);
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => setDpr(1)}
      onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, 1.5))}
      onFallback={() => setDpr(1)}
    />
  );
}
