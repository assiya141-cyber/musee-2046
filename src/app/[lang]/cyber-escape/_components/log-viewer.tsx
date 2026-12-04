"use client";

import { useDeferredValue, useId, useState } from "react";

import type { EscapeTexts } from "../i18n/types";
import { vaultLog, type LogLine } from "./log-data";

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
export function LogViewer({ t }: { t: Texts }) {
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

  return (
    <div className="grid gap-4">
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
