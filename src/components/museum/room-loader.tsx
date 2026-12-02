"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { roomProgress, roomProgressOnServer, subscribeRoomProgress } from "./room-progress";

/**
 * Loading screen of the 3D hall (reference/DESIGN.md §9): full screen on
 * --abyss, the gold columns logo drawn stroke by stroke (1.6s), the load
 * percentage, and a line of the story that changes every few seconds. It
 * covers the hall from the very first byte of HTML and fades out (.5s)
 * once a complete picture of the hall has been drawn, so the visitor never
 * sees an empty scene.
 */

/** The museum's columns (TempleIcon), as strokes so they can be drawn. */
const STROKES = [
  "M2 19V14.5L28 1l26 13.5V19Z",
  "M9.4 15H46.6",
  "M4 21.5h48v3H4Z",
  "M8 27h5v16H8Z",
  "M19 27h5v16h-5Z",
  "M32 27h5v16h-5Z",
  "M43 27h5v16h-5Z",
  "M4 45h48v2.8H4Z",
  "M1 49h54v3H1Z",
];

const LINE_EVERY = 3200;
const FADE = 500;

export function RoomLoader({ label, lines }: { label: string; lines: readonly string[] }) {
  const { progress, ready } = useSyncExternalStore(subscribeRoomProgress, roomProgress, roomProgressOnServer);
  const [line, setLine] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (ready) return;
    const timer = setInterval(() => setLine((i) => (i + 1) % lines.length), LINE_EVERY);
    return () => clearInterval(timer);
  }, [ready, lines.length]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => setGone(true), FADE);
    return () => clearTimeout(timer);
  }, [ready]);

  if (gone) return null;
  const percent = Math.round(progress * 100);

  return (
    <div className="room-loader" data-done={ready ? "" : undefined}>
      <svg viewBox="-1 -1 58 54" className="room-loader-logo" aria-hidden>
        {STROKES.map((d, i) => (
          <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 0.1375}s` }} />
        ))}
      </svg>
      <p
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="room-loader-percent"
      >
        {percent}
        <span aria-hidden>%</span>
      </p>
      <p key={line} className="room-loader-line type-body">
        {lines[line]}
      </p>
      {/* Without scripts the hall never draws: its links stay reachable. */}
      <noscript>
        <style>{".room-loader{display:none}"}</style>
      </noscript>
    </div>
  );
}
