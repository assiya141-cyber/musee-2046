"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import type { GlobeId } from "./globe-motion";

const EarthGlobe = dynamic(() => import("./earth-globe"), { ssr: false });

/**
 * If WebGL is missing (the renderer cannot create a context) or the scene
 * throws, the photo simply stays empty. There is deliberately no WebGL probe
 * beforehand: creating a throwaway context during hydration can block the
 * main thread for seconds on some machines.
 */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const reducedMotion = "(prefers-reduced-motion: reduce)";

const noSubscription = () => () => {};

/*
 * During the journey the hall's globe waits for its canvas until the
 * travelling Earth has landed (html[data-journey-dome="wait"]): creating a
 * WebGL context blocks the page for a moment, and the tunnel must not stutter.
 */
function subscribeJourney(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-journey-dome"] });
  return () => observer.disconnect();
}
const domeWaits = () => document.documentElement.dataset.journeyDome === "wait";

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Client-only home of the 3D Earth. The accessible description lives on
 * the wrapper (role="img"), so it is in the server HTML before the canvas
 * loads. The globe only animates while it is on screen.
 */
export function GlobeSlot({ id, label }: { id?: GlobeId; label: string }) {
  const still = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotion).matches,
    () => true,
  );
  // False on the server and during hydration, true once on the client: the
  // canvas only ever mounts in the browser.
  const onClient = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  const waiting = useSyncExternalStore(subscribeJourney, () => id === "dome" && domeWaits(), () => false);

  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} role="img" aria-label={label} data-globe-slot={id} className="absolute inset-0">
      {onClient && !waiting && (
        <SceneBoundary>
          <EarthGlobe id={id} still={still} active={onScreen} />
        </SceneBoundary>
      )}
    </div>
  );
}
