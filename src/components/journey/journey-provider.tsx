"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { Dictionary } from "@/i18n/types";

import type { Run } from "./journey-overlay";

const JourneyOverlay = dynamic(() => import("./journey-overlay"), { ssr: false });

type JourneyApi = {
  /** Starts the journey to `href` (the 2046 hall). Returns false if it cannot run. */
  start: (href: string) => boolean;
  /** Loads the journey ahead of a likely click (hover, focus, touch). */
  prepare: (href: string) => void;
};

const JourneyContext = createContext<JourneyApi | null>(null);

export function useJourney() {
  return useContext(JourneyContext);
}

const reducedMotion = "(prefers-reduced-motion: reduce)";

/**
 * The 2046 hall's 3D canvas is built ahead, while the homepage is at rest,
 * so creating it never stutters the tunnel (see museum/room-runtime.ts).
 */
function warmHall() {
  void import("@/components/museum/room-runtime").then(({ warmRoom }) => warmRoom());
}

/**
 * Lives in the [lang] layout, around every page, so the journey keeps
 * running while the route changes underneath it. The page content sits in
 * `.journey-page`, which the journey fades and settles (globals.css).
 */
export function JourneyProvider({ t, children }: { t: Dictionary["journey"]; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [run, setRun] = useState<Run | null>(null);
  const [prepared, setPrepared] = useState(false);
  const [reduced, setReduced] = useState(false);
  const controls = useRef<{ skip: () => void; abort: () => void } | null>(null);

  const path = useRef(pathname);
  const startPath = useRef<string | null>(null);
  useEffect(() => {
    path.current = pathname;
    // Browser Back (or any other route) during the journey: drop it.
    if (run && pathname !== startPath.current && pathname !== run.href) controls.current?.abort();
  }, [pathname, run]);

  const prepare = useCallback(
    (href: string) => {
      router.prefetch(href);
      setPrepared(true);
      warmHall();
    },
    [router],
  );

  const start = useCallback(
    (href: string) => {
      if (run) return true;
      router.prefetch(href);
      warmHall();
      setReduced(window.matchMedia(reducedMotion).matches);
      setPrepared(true);
      startPath.current = path.current;
      setRun({ href, id: performance.now() });
      return true;
    },
    [router, run],
  );

  const api = useMemo(() => ({ start, prepare }), [start, prepare]);

  return (
    <JourneyContext.Provider value={api}>
      <div className="journey-page flex flex-1 flex-col">{children}</div>
      {prepared && (
        <JourneyOverlay
          run={run}
          t={t}
          reduced={reduced}
          controlsRef={controls}
          navigate={(href) => router.push(href)}
          hasArrived={(href) => path.current === href}
          onEnd={() => setRun(null)}
        />
      )}
      <p aria-live="polite" className="sr-only">
        {run ? t.travelling : ""}
      </p>
    </JourneyContext.Provider>
  );
}
