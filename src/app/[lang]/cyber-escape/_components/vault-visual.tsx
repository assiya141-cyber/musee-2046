"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

import type { Theme } from "./progress";
import type { VaultPalette } from "./vault-canvas";

/* three.js is heavy: the 3D door loads on its own, after the text and the game. */
const VaultCanvas = dynamic(() => import("./vault-canvas").then((m) => m.VaultCanvas), { ssr: false });

/** The museum's colours (DESIGN1) in hex for three.js: Bronze Light is the light on the metal, Sky Link the opened rings. */
const PALETTES: Record<Theme, VaultPalette> = {
  dark: { door: "#1d1d1f", rim: "#c99a5b", ring: "#6e6e73", accent: "#2997ff", inside: "#06182c" },
  light: { door: "#e8e8ed", rim: "#b08a52", ring: "#86868b", accent: "#0071e3", inside: "#dbe9fb" },
};

/** No WebGL (old phone, blocked GPU)? Keep the 2D drawing instead of an error. */
export class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The same three rings in flat SVG: shown while the 3D loads, and if it cannot. */
function FlatVault({ solved }: { solved: readonly boolean[] }) {
  const radii = [44, 70, 96];
  return (
    <svg viewBox="-150 -150 300 300" className="ce-vault-flat" aria-hidden focusable="false">
      <circle r="122" className="ce-flat-door" />
      {radii.map((r, i) => (
        <g key={r} className={solved[i] ? "ce-flat-ring is-open" : "ce-flat-ring"}>
          <circle r={r} />
          <rect x={-7} y={-r - 4} width={14} height={8} rx={2} transform={solved[i] ? undefined : `rotate(${[130, -150, 220][i]})`} />
        </g>
      ))}
      <circle r="12" className={solved.every(Boolean) ? "ce-flat-core is-open" : "ce-flat-core"} />
    </svg>
  );
}

export function VaultVisual({
  solved,
  open,
  still,
  theme,
  onPick,
}: {
  solved: readonly boolean[];
  open: boolean;
  still: boolean;
  theme: Theme;
  onPick?: (index: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="ce-vault" aria-hidden>
      {!ready && <FlatVault solved={solved} />}
      <WebGLBoundary>
        <VaultCanvas
          active={onScreen}
          still={still}
          solved={solved}
          open={open}
          palette={PALETTES[theme]}
          onReady={() => setReady(true)}
          onPick={onPick}
        />
      </WebGLBoundary>
    </div>
  );
}
