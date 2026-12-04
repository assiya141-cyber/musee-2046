"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

import { towers, type LogLine } from "./log-data";

/*
 * Lock 3 in 3D: the night's log as a server room. Each IP address is a
 * tower, each request a block, stacked in time order from the floor up:
 * grey when it went through, amber when the server refused it (4xx), red
 * when it erased something (DELETE). A brute-force attack shows as a tall
 * column of amber: this is how a security team spots it on a dashboard.
 *
 * aria-hidden: the log table under it holds the same lines, and its IP
 * buttons do what a click on a tower does.
 */

export type CityPalette = { block: string; refused: string; erased: string; accent: string; floor: string; label: string };

const GAP = 1.05;
const BLOCK = { w: 0.62, h: 0.17, step: 0.2 };
const x = (i: number) => (i - (towers.length - 1) / 2) * GAP;

function colorOf(l: LogLine, p: CityPalette) {
  if (l.method === "DELETE") return p.erased;
  if (l.status >= 400) return p.refused;
  return p.block;
}

/** The IP addresses written on the floor, under their towers. */
function useFloorLabels(p: CityPalette) {
  const invalidate = useThree((s) => s.invalidate);
  const canvasElement = useThree((s) => s.gl.domElement);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 256;
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);

  useEffect(() => {
    const canvas = texture.image as HTMLCanvasElement;
    const family = getComputedStyle(canvasElement).fontFamily || "monospace";
    let live = true;
    const draw = () => {
      const ctx = canvas.getContext("2d");
      if (!live || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = p.label;
      ctx.font = `600 54px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const span = GAP * towers.length;
      towers.forEach((tw, i) => {
        const cx = ((x(i) + span / 2) / span) * canvas.width;
        const [a, b] = [tw.ip.slice(0, tw.ip.lastIndexOf(".") + 1), tw.ip.slice(tw.ip.lastIndexOf(".") + 1)];
        ctx.fillText(a, cx, 72);
        ctx.fillText(b, cx, 144);
      });
      refresh(texture);
      invalidate();
    };
    draw();
    document.fonts?.ready.then(draw).catch(() => {});
    return () => {
      live = false;
    };
  }, [texture, canvasElement, invalidate, p.label]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** The page's cursor (a tower under the mouse is clickable). */
function setCursor(value: string) {
  document.body.style.cursor = value;
}

/** Sends a canvas to the GPU again (outside the hook: three.js objects are mutable by design). */
function refresh(texture: CanvasTexture) {
  texture.needsUpdate = true;
}

function City({ palette, selected, still, onPick, onHover }: Omit<Props, "onReady">) {
  const room = useRef<Group>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const labels = useFloorLabels(palette);
  const span = GAP * towers.length;

  // A slow sway, so the eye reads the towers as volumes (still with reduced motion).
  useFrame(({ clock }) => {
    if (room.current && !still) room.current.rotation.y = Math.sin(clock.elapsedTime * 0.25) * 0.22;
  });

  function hover(ip: string | null) {
    setHovered(ip);
    onHover(ip);
    setCursor(ip ? "pointer" : "");
  }
  useEffect(() => () => setCursor(""), []);

  return (
    <group ref={room} position={[0, -1.1, 0]}>
      {/* The floor, with the addresses */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0.2]}>
        <planeGeometry args={[span + 0.4, 2.4]} />
        <meshStandardMaterial color={palette.floor} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.82]}>
        <planeGeometry args={[span, span / 8]} />
        <meshBasicMaterial map={labels} transparent depthWrite={false} />
      </mesh>

      {towers.map((tw, i) => {
        const lit = tw.ip === selected || tw.ip === hovered;
        const height = tw.lines.length * BLOCK.step;
        return (
          <group key={tw.ip} position={[x(i), 0, 0]}>
            {tw.lines.map((l, j) => (
              <mesh key={j} position={[0, j * BLOCK.step + BLOCK.h / 2, 0]}>
                <boxGeometry args={[BLOCK.w, BLOCK.h, BLOCK.w]} />
                <meshStandardMaterial
                  color={colorOf(l, palette)}
                  emissive={tw.ip === hovered ? "#ffffff" : "#000000"}
                  emissiveIntensity={tw.ip === hovered ? 0.1 : 0}
                  roughness={0.5}
                  metalness={0.3}
                />
              </mesh>
            ))}
            {/* The chosen tower stands on a lit plinth */}
            <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[BLOCK.w + 0.24, BLOCK.w + 0.24]} />
              <meshBasicMaterial color={palette.accent} transparent opacity={tw.ip === selected ? 0.9 : lit ? 0.4 : 0} depthWrite={false} />
            </mesh>
            {/* The click target: the whole column, a little wider than the blocks */}
            <mesh
              position={[0, Math.max(height, 0.6) / 2, 0]}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onPick(tw.ip);
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                hover(tw.ip);
              }}
              onPointerOut={() => hover(null)}
            >
              <boxGeometry args={[BLOCK.w + 0.3, Math.max(height, 0.6) + 0.2, BLOCK.w + 0.3]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

type Props = {
  palette: CityPalette;
  /** The IP the log is filtered on, if any. */
  selected: string | null;
  still: boolean;
  onPick: (ip: string) => void;
  onHover: (ip: string | null) => void;
  onReady?: () => void;
};

export function LogCityCanvas({ onReady, ...city }: Props) {
  return (
    <Canvas
      aria-hidden
      frameloop={city.still ? "demand" : "always"}
      dpr={[1, 1.75]}
      camera={{ fov: 38, near: 0.1, far: 60, position: [0, 2.3, 6.3] }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0.55, 0);
        onReady?.();
      }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      className="ce-city-canvas"
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 6, 5]} intensity={1.5} />
      <directionalLight position={[-5, 2, -2]} intensity={0.35} />
      <City {...city} />
    </Canvas>
  );
}
