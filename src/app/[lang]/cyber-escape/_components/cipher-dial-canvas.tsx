"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, MathUtils, SRGBColorSpace, type Group } from "three";

/*
 * César's wheel as a real dial: the outer ring holds the letters of the
 * scrambled message, the inner disc the plain letters. Turning the inner
 * disc by `shift` notches lines up each plain letter under its scrambled
 * twin, exactly like the flat wheel it replaces (same order, same turn).
 *
 * Decorative copy of the slider (aria-hidden): the range input and the
 * two buttons beside it stay the way to use it with a keyboard.
 */

export type DialPalette = {
  body: string;
  face: string;
  inner: string;
  ink: string;
  accent: string;
};

type Props = {
  letters: readonly string[];
  shift: number;
  still: boolean;
  palette: DialPalette;
  onReady?: () => void;
};

const OUTER = { inner: 1.05, outer: 1.5, letters: 1.28 };
const INNER = { radius: 1.02, letters: 0.8 };
const SIZE = 1024;
const TILT: [number, number, number] = [-0.32, 0.18, 0];

/** The equivalent of `target` closest to `current`, so the disc never turns the long way round. */
function nearest(current: number, target: number) {
  return target + Math.round((current - target) / (Math.PI * 2)) * Math.PI * 2;
}

/**
 * Letters around a circle, clockwise from the top, on a square canvas that
 * covers a disc of radius `extent` (the planar UVs of RingGeometry and
 * CircleGeometry map it this way).
 */
function paintLetters(
  canvas: HTMLCanvasElement,
  {
    letters,
    extent,
    radius,
    fontPx,
    fontFamily,
    ink,
    background,
    ticks,
  }: {
    letters: readonly string[];
    extent: number;
    radius: number;
    fontPx: number;
    fontFamily: string;
    ink: string;
    background: string;
    ticks: string;
  },
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const c = SIZE / 2;
  const r = (radius / extent) * c;
  const step = (Math.PI * 2) / letters.length;
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, SIZE, SIZE);
  // A thin tick between two letters, so each notch reads as a slot.
  ctx.strokeStyle = ticks;
  ctx.lineWidth = 3;
  letters.forEach((_, i) => {
    const a = (i + 0.5) * step;
    ctx.beginPath();
    ctx.moveTo(c + Math.sin(a) * (r - fontPx * 0.62), c - Math.cos(a) * (r - fontPx * 0.62));
    ctx.lineTo(c + Math.sin(a) * (r + fontPx * 0.62), c - Math.cos(a) * (r + fontPx * 0.62));
    ctx.stroke();
  });
  ctx.fillStyle = ink;
  ctx.font = `600 ${fontPx}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  letters.forEach((letter, i) => {
    const a = i * step;
    ctx.save();
    ctx.translate(c + Math.sin(a) * r, c - Math.cos(a) * r);
    ctx.rotate(a);
    ctx.fillText(letter, 0, 0);
    ctx.restore();
  });
}

/** Sends the canvas to the GPU again (outside the hook: three.js objects are mutable by design). */
function upload(texture: CanvasTexture) {
  texture.needsUpdate = true;
}

function useLetterTexture(paint: (canvas: HTMLCanvasElement) => void, deps: readonly unknown[]) {
  const invalidate = useThree((s) => s.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    let live = true;
    const draw = () => {
      if (!live) return;
      paint(canvas);
      upload(texture);
      invalidate();
    };
    draw();
    // Draw again once the page's fonts are in: the first pass may use a fallback face.
    document.fonts?.ready.then(draw).catch(() => {});
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `deps` lists what `paint` reads.
  }, [texture, invalidate, ...deps]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Dial({ letters, shift, still, palette }: Omit<Props, "onReady">) {
  const disc = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  // The page's font (Latin mono, or Arabic sans), inherited by the canvas from its wrapper.
  const canvasElement = useThree((s) => s.gl.domElement);
  const fontFamily = useMemo(() => getComputedStyle(canvasElement).fontFamily || "monospace", [canvasElement]);
  const n = letters.length;
  const step = (Math.PI * 2) / n;
  const key = letters.join("");

  const outerMap = useLetterTexture(
    (canvas) =>
      paintLetters(canvas, {
        letters,
        extent: OUTER.outer,
        radius: OUTER.letters,
        fontPx: n > 26 ? 60 : 66,
        fontFamily,
        ink: palette.ink,
        background: palette.face,
        ticks: palette.body,
      }),
    [key, fontFamily, palette.ink, palette.face, palette.body],
  );
  const innerMap = useLetterTexture(
    (canvas) =>
      paintLetters(canvas, {
        letters,
        extent: INNER.radius,
        radius: INNER.letters,
        fontPx: n > 26 ? 84 : 92,
        fontFamily,
        ink: palette.accent,
        background: palette.inner,
        ticks: palette.face,
      }),
    [key, fontFamily, palette.accent, palette.inner, palette.face],
  );

  // Clockwise on screen, as on the flat wheel: three.js turns the other way.
  const target = -shift * step;

  // The scene only draws when something changes (frameloop "demand"):
  // a new shift asks for a frame, and the disc asks for the next ones until it rests.
  useEffect(() => invalidate(), [target, invalidate]);
  useFrame((_, delta) => {
    const d = disc.current;
    if (!d) return;
    const goal = nearest(d.rotation.z, target);
    d.rotation.z = still ? goal : MathUtils.damp(d.rotation.z, goal, 9, Math.min(delta, 0.05));
    if (Math.abs(d.rotation.z - goal) > 1e-4) invalidate();
    else d.rotation.z = goal;
  });

  return (
    <group rotation={TILT}>
      {/* The body */}
      <mesh position={[0, 0, -0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 0.26, 96]} />
        <meshStandardMaterial color={palette.body} roughness={0.45} metalness={0.55} />
      </mesh>
      {/* The outer ring: the scrambled letters, fixed */}
      <mesh position={[0, 0, 0.001]}>
        <ringGeometry args={[OUTER.inner, OUTER.outer, 128, 1]} />
        <meshStandardMaterial map={outerMap} roughness={0.7} metalness={0.1} />
      </mesh>
      {/* The inner disc: the plain letters, turned by the shift */}
      <group ref={disc} position={[0, 0, 0.07]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[INNER.radius, INNER.radius, 0.14, 96]} />
          <meshStandardMaterial color={palette.body} roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.071]}>
          <circleGeometry args={[INNER.radius - 0.01, 128]} />
          <meshStandardMaterial map={innerMap} roughness={0.65} metalness={0.1} />
        </mesh>
        {/* The knob, with a grip line that shows the disc turning */}
        <mesh position={[0, 0, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.14, 48]} />
          <meshStandardMaterial color={palette.body} roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.1, 0.215]}>
          <boxGeometry args={[0.05, 0.2, 0.01]} />
          <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.5} />
        </mesh>
      </group>
      {/* The reading mark at the top: the pair of letters under it is one notch of the code */}
      <mesh position={[0, 1.66, 0.06]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.09, 0.2, 3]} />
        <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, (OUTER.letters + INNER.letters) / 2 + 0.06, 0.16]}>
        <planeGeometry args={[0.36, OUTER.letters - INNER.letters + 0.5]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function CipherDialCanvas({ onReady, ...dial }: Props) {
  return (
    <Canvas
      aria-hidden
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ fov: 35, near: 0.1, far: 30, position: [0, 0, 5.9] }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={() => onReady?.()}
      className="ce-dial-canvas"
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[2, 3, 5]} intensity={1.5} />
      <directionalLight position={[-3, -2, 2]} intensity={0.3} />
      <Dial {...dial} />
    </Canvas>
  );
}
