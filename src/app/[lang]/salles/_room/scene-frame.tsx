"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import type { CommonText } from "./i18n/types";
import { s } from "./classes";
import type { Shape3D } from "./types";

/* Chargé en différé : le code three.js n'est téléchargé que lorsqu'un objet 3D approche de l'écran. */
const ObjectCanvas = dynamic(() => import("./object-canvas"), { ssr: false });

const reducedMotion = "(prefers-reduced-motion: reduce)";
const noSubscription = () => () => {};
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/** WebGL est-il disponible ? Vérification légère, sans créer de contexte. */
const hasWebGL = () => typeof window !== "undefined" && "WebGLRenderingContext" in window;

/** Si la 3D échoue (pas de WebGL, erreur), on affiche le dessin 2D. */
class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Dessin 2D de chaque forme : affiché sans WebGL, avec « moins de mouvement »,
 * et avant le chargement de la 3D. Même trait doré que la 3D.
 */
export function ShapeDrawing({ shape }: { shape: Shape3D }) {
  const common = { viewBox: "0 0 200 140", fill: "none", "aria-hidden": true, focusable: "false" as const, className: "h-full w-full" };
  switch (shape) {
    case "network": {
      const layers = [
        [30, 50, 70, 90, 110],
        [20, 40, 60, 80, 100, 120],
        [20, 40, 60, 80, 100, 120],
        [40, 60, 80, 100],
      ];
      const xs = [40, 80, 120, 160];
      return (
        <svg {...common}>
          <g className="stroke-ice/25" strokeWidth="0.5">
            {layers.slice(0, -1).map((layer, l) => layer.map((y) => layers[l + 1].map((y2) => <path key={`${l}-${y}-${y2}`} d={`M${xs[l]} ${y}L${xs[l + 1]} ${y2}`} />)))}
          </g>
          {layers.map((layer, l) => layer.map((y) => <circle key={`${l}-${y}`} cx={xs[l]} cy={y} r="3.2" className={`${s.pulse} fill-gold-light`} />))}
        </svg>
      );
    }
    case "orbit":
      return (
        <svg {...common}>
          <circle cx="100" cy="70" r="34" className="stroke-gold" strokeWidth="1.2" />
          <path d="M70 58q30 10 60 0M68 76q32 10 64 0" className="stroke-gold/50" strokeWidth="0.8" />
          <ellipse cx="100" cy="70" rx="72" ry="18" className="stroke-gold-light" strokeWidth="1" />
          <circle cx="168" cy="62" r="5" className={`${s.pulse} fill-ice`} />
        </svg>
      );
    case "helix":
      return (
        <svg {...common}>
          <path d="M60 20c40 0 40 25 80 25S180 70 140 70 100 95 60 95 20 120 60 120" className="stroke-gold" strokeWidth="1.2" />
          <path d="M140 20c-40 0-40 25-80 25S20 70 60 70s40 25 80 25 40 25 0 25" className="stroke-gold-light/70" strokeWidth="1.2" />
          <path d="M80 32h40M80 58h40M80 82h40M80 108h40" className="stroke-ice/50" strokeWidth="0.8" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="100" cy="70" r="44" className="stroke-gold" strokeWidth="1.2" />
          <ellipse cx="100" cy="70" rx="18" ry="44" className="stroke-gold/50" strokeWidth="0.8" />
          <path d="M56 70h88M64 48h72M64 92h72" className="stroke-gold/50" strokeWidth="0.8" />
          <circle cx="160" cy="34" r="4" className={`${s.pulse} fill-ice`} />
          <circle cx="40" cy="106" r="4" className={`${s.pulse} fill-gold-light`} />
        </svg>
      );
    case "knot":
      return (
        <svg {...common}>
          <path d="M100 30c40 0 50 50 10 60S40 70 60 45s70-10 80 20-30 50-60 40-30-75 20-75z" className="stroke-gold-light" strokeWidth="1.2" />
        </svg>
      );
    case "rings":
      return (
        <svg {...common}>
          <circle cx="80" cy="62" r="32" className="stroke-gold-light" strokeWidth="1.2" />
          <circle cx="120" cy="62" r="32" className="stroke-gold" strokeWidth="1.2" />
          <circle cx="100" cy="92" r="32" className="stroke-ice/80" strokeWidth="1.2" />
        </svg>
      );
    case "crystal":
      return (
        <svg {...common}>
          <path d="M100 14 150 70 100 126 50 70Z M50 70h100 M100 14v112" className="stroke-gold-light" strokeWidth="1.2" />
          <path d="M100 44 124 70 100 96 76 70Z" className="stroke-ice/70" strokeWidth="0.9" />
        </svg>
      );
  }
}

type Props = {
  shape: Shape3D;
  /** Grande scène (avec commandes) ou petit objet décoratif d'une carte. */
  size: "hero" | "card";
  /** Grande scène seulement : description pour les lecteurs d'écran. */
  label?: string;
  labels?: CommonText["scene"];
};

/** Un objet 3D chargé en différé, avec son dessin 2D de secours. */
export function SceneFrame({ shape, size, label, labels }: Props) {
  const still = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedMotion).matches, () => true);
  const onClient = useSyncExternalStore(noSubscription, () => true, () => false);

  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hero = size === "hero";
  const use3d = onClient && near && !still && hasWebGL();
  const fallback = (
    <div className={hero ? "h-full p-[8%]" : "h-full p-2"}>
      <ShapeDrawing shape={shape} />
    </div>
  );
  const scene = use3d ? (
    <SceneBoundary fallback={fallback}>
      <ObjectCanvas shape={shape} turn={turn} still={still} active={onScreen} controls={hero} />
    </SceneBoundary>
  ) : (
    fallback
  );

  if (!hero) {
    return (
      <div ref={box} aria-hidden className="h-full w-full">
        {scene}
      </div>
    );
  }

  const button = "type-ui min-h-11 rounded-full border border-gold/60 px-4 py-2 text-gold-light transition-colors hover:bg-gold hover:text-abyss";
  return (
    <div className="flex flex-col gap-4">
      <div
        ref={box}
        role="img"
        aria-label={label}
        className="card-niche-strong relative aspect-[4/3] cursor-grab overflow-hidden rounded-[1.25rem] border border-gold/25 active:cursor-grabbing"
      >
        {scene}
      </div>
      {/* Les commandes n'existent qu'avec la 3D ; le dessin 2D est une image fixe. */}
      {use3d && labels && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="type-small text-muted">{labels.hint}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setTurn((v) => v - Math.PI / 4)} className={button}>
              <span aria-hidden className="me-1">
                ↺
              </span>
              {labels.rotateLeft}
            </button>
            <button type="button" onClick={() => setTurn((v) => v + Math.PI / 4)} className={button}>
              {labels.rotateRight}
              <span aria-hidden className="ms-1">
                ↻
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
