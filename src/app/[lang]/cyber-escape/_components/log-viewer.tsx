"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";

import type { EscapeTexts } from "../i18n/types";
import type { CityPalette } from "./log-city-canvas";
import { towers, vaultLog, type LogLine } from "./log-data";
import { useTheme, type Theme } from "./progress";
import { WebGLBoundary } from "./vault-visual";

/* three.js loads on its own, after the table: the log is readable at once. */
const LogCityCanvas = dynamic(() => import("./log-city-canvas").then((m) => m.LogCityCanvas), { ssr: false });

/** The museum's colours (DESIGN1) in hex for three.js, with the table's data colours (amber = refused, red = erased). */
const CITY_PALETTES: Record<Theme, CityPalette> = {
  dark: { block: "#6e6e73", refused: "#e2b24a", erased: "#ff3037", accent: "#2997ff", floor: "#111111", label: "#f5f5f7" },
  light: { block: "#aeaeb2", refused: "#b07c00", erased: "#d70015", accent: "#0071e3", floor: "#e8e8ed", label: "#1d1d1f" },
};

/**
 * The log in 3D: one tower per IP address. Hovering a tower names it under
 * the scene; clicking it filters the table on that address (click again to
 * clear). The table's IP buttons do the same with a keyboard.
 */
function ServerRoom({ t, selected, onPick, still }: { t: Texts["city"]; selected: string | null; onPick: (ip: string) => void; still: boolean }) {
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shown = towers.find((tw) => tw.ip === (hovered ?? selected));

  return (
    <figure className="ce-city">
      <figcaption className="ce-city-head">
        <span className="ce-subtool-title">{t.title}</span>
        <span className="ce-faint">{t.hint}</span>
      </figcaption>
      <div ref={box} className="ce-city-stage" aria-hidden>
        <WebGLBoundary>
          {onScreen && <LogCityCanvas palette={CITY_PALETTES[theme]} selected={selected} still={still} onPick={onPick} onHover={setHovered} />}
        </WebGLBoundary>
      </div>
      <div className="ce-city-foot" aria-hidden>
        <ul className="ce-city-legend">
          <li data-kind="ok">{t.ok}</li>
          <li data-kind="refused">{t.refused}</li>
          <li data-kind="erased">{t.erased}</li>
        </ul>
        <p className="ce-mono ce-city-info">
          {shown
            ? t.tower
                .replace("{ip}", shown.ip)
                .replace("{n}", String(shown.lines.length))
                .replace("{refused}", String(shown.refused))
                .replace("{erased}", String(shown.erased))
            : "\u00a0"}
        </p>
      </div>
    </figure>
  );
}

type Texts = EscapeTexts["tools"]["logs"];

const families = ["all", "2", "4"] as const;
type Family = (typeof families)[number];

/** Row colour: refused (4xx) in amber, erasing (DELETE) in red. */
function tone(l: LogLine) {
  if (l.method === "DELETE") return "bad";
  if (l.status >= 400) return "warn";
  return undefined;
}

/** Lock 3's tool: the vault's access log, with a text filter, a status filter and one-click IP filters. */
export function LogViewer({ t, still }: { t: Texts; still: boolean }) {
  const filterId = useId();
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<Family>("all");
  const deferred = useDeferredValue(query.trim().toLowerCase());

  const rows = vaultLog.filter((l) => {
    if (family !== "all" && !String(l.status).startsWith(family)) return false;
    if (!deferred) return true;
    return `${l.time} ${l.ip} ${l.method} ${l.path} ${l.status} ${l.size} ${l.agent}`.toLowerCase().includes(deferred);
  });

  const familyLabel = (f: Family) => (f === "all" ? t.all : `${f}xx`);
  const selected = towers.some((tw) => tw.ip === query.trim()) ? query.trim() : null;

  return (
    <div className="grid gap-4">
      <ServerRoom t={t.city} selected={selected} still={still} onPick={(ip) => setQuery(ip === selected ? "" : ip)} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1">
          <label htmlFor={filterId} className="ce-label">
            {t.filter}
          </label>
          <input
            id={filterId}
            type="search"
            className="ce-input ce-mono"
            dir="ltr"
            value={query}
            placeholder={t.placeholder}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.columns.status}>
          {families.map((f) => (
            <button key={f} type="button" className="ce-chip ce-chip-toggle" aria-pressed={family === f} onClick={() => setFamily(f)}>
              {familyLabel(f)}
            </button>
          ))}
        </div>
        {(query || family !== "all") && (
          <button
            type="button"
            className="ce-btn ce-btn-ghost ce-btn-sm"
            onClick={() => {
              setQuery("");
              setFamily("all");
            }}
          >
            {t.clear}
          </button>
        )}
      </div>

      <p className="ce-mono ce-faint" aria-live="polite">
        {t.count.replace("{shown}", String(rows.length)).replace("{total}", String(vaultLog.length))}
      </p>

      <div className="ce-table-wrap" tabIndex={0} role="region" aria-label={t.label}>
        <table className="ce-table" dir="ltr">
          <caption className="sr-only">{t.label}</caption>
          <thead>
            <tr>
              <th scope="col">{t.columns.time}</th>
              <th scope="col">{t.columns.ip}</th>
              <th scope="col">{t.columns.request}</th>
              <th scope="col">{t.columns.status}</th>
              <th scope="col">{t.columns.size}</th>
              <th scope="col">{t.columns.agent}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l, i) => (
              <tr key={`${l.time}-${l.ip}-${i}`} data-tone={tone(l)}>
                <td>{l.time}</td>
                <td>
                  <button type="button" className="ce-ip-btn" onClick={() => setQuery(l.ip)} aria-label={t.byIp.replace("{ip}", l.ip)}>
                    {l.ip}
                  </button>
                </td>
                <td>
                  {l.method} {l.path}
                </td>
                <td>{l.status}</td>
                <td>{l.size}</td>
                <td className="ce-agent">{l.agent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
