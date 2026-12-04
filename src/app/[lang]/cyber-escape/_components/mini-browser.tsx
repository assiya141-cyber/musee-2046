"use client";

import { Fragment, useEffect, useId, useState, type FormEvent } from "react";

import type { Locale } from "@/i18n/config";

import type { EscapeTexts } from "../i18n/types";
import { ChevronIcon, HomeIcon } from "./icons";

type Page = { host: string; path: string; status: number; statusText: string; contentType: string; body: string; links: string[] };

type Texts = EscapeTexts["tools"]["browser"];

/** Where the practice internet starts (fake hosts, served by /api/cyber-escape/site). */
const START_HOST = "musee2046.local";

async function fetchPage(host: string, path: string, locale: Locale): Promise<Page> {
  const url = `/api/cyber-escape/site?host=${encodeURIComponent(host)}&path=${encodeURIComponent(path)}&lang=${locale}`;
  const response = await fetch(url, { cache: "no-store" });
  return (await response.json()) as Page;
}

/**
 * What the player typed → host + path. "/robots.txt" stays on the current
 * host; "recette.musee2046.local/x" or "https://certificats.local/?q=…"
 * change host.
 */
function parseAddress(input: string, currentHost: string): { host: string; path: string } {
  const value = input.trim().replace(/^https?:\/\//i, "");
  if (value === "" || value.startsWith("/") || value.startsWith("?")) {
    return { host: currentHost, path: value.startsWith("?") ? `/${value}` : value || "/" };
  }
  const cut = value.search(/[/?#]/);
  const host = (cut === -1 ? value : value.slice(0, cut)).toLowerCase();
  const rest = cut === -1 ? "/" : value.slice(cut);
  return { host, path: rest.startsWith("/") ? rest : `/${rest}` };
}

/** HTML comments are what this lock is about: show them in the signal colour. */
function Code({ text }: { text: string }) {
  const parts = text.split(/(<!--[\s\S]*?-->)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("<!--") ? (
          <span key={i} className="ce-code-comment">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/**
 * Lock 1's tool: a tiny browser on the museum's practice internet. It shows
 * the raw answer of the server (like "view source" or curl), never runs it:
 * the body is plain text in React, so nothing in it can execute.
 */
export function MiniBrowser({ locale, t }: { locale: Locale; t: Texts }) {
  const inputId = useId();
  const [address, setAddress] = useState(`${START_HOST}/`);
  const [history, setHistory] = useState<{ host: string; path: string }[]>([]);
  const [page, setPage] = useState<Page | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  // First page: the homepage of the practice site.
  useEffect(() => {
    let alive = true;
    fetchPage(START_HOST, "/", locale)
      .then((p) => {
        if (!alive) return;
        setPage(p);
        setStatus("ready");
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [locale]);

  async function open(host: string, path: string, remember = true) {
    setStatus("loading");
    try {
      const next = await fetchPage(host, path || "/", locale);
      if (remember && page) setHistory((h) => [...h, { host: page.host, path: page.path }].slice(-20));
      setPage(next);
      setAddress(`${next.host}${next.path}`);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const target = parseAddress(address, page?.host ?? START_HOST);
    void open(target.host, target.path);
  }

  function back() {
    const previous = history.at(-1);
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    void open(previous.host, previous.path, false);
  }

  const ok = page && page.status < 400;

  return (
    <div className="ce-browser">
      <form onSubmit={submit} className="ce-browser-bar">
        <button type="button" className="ce-icon-btn ce-icon-btn-sm" onClick={back} disabled={history.length === 0} aria-label={t.back}>
          <ChevronIcon className="size-4 rtl:-scale-x-100" />
        </button>
        <button type="button" className="ce-icon-btn ce-icon-btn-sm" onClick={() => void open(START_HOST, "/")} aria-label={t.home}>
          <HomeIcon className="size-4" />
        </button>
        <label htmlFor={inputId} className="sr-only">
          {t.address}
        </label>
        <div className="ce-address" dir="ltr">
          <span className="ce-address-origin" aria-hidden>
            https://
          </span>
          <input
            id={inputId}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="ce-address-input"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            maxLength={200}
            inputMode="url"
          />
        </div>
        <button type="submit" className="ce-btn ce-btn-ghost ce-btn-sm">
          {t.go}
        </button>
      </form>

      <div className="ce-browser-status" aria-live="polite">
        <span className="ce-eyebrow">{t.response}</span>
        {status === "loading" && <span className="ce-mono ce-faint">{t.loading}</span>}
        {status === "error" && <span className="ce-mono ce-danger">{t.error}</span>}
        {status === "ready" && page && (
          <span className="ce-mono" dir="ltr">
            <span className={ok ? "ce-accent" : "ce-danger"}>
              HTTP {page.status} {page.statusText}
            </span>
            <span className="ce-faint"> · {page.contentType}</span>
          </span>
        )}
      </div>

      {page && (
        <div className="ce-browser-body">
          <pre className="ce-pre" dir="ltr" tabIndex={0} aria-label={`https://${page.host}${page.path}`}>
            <Code text={page.body} />
          </pre>
          {page.links.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="ce-eyebrow">{t.links}</span>
              {page.links.map((link) => (
                <button key={link} type="button" className="ce-chip ce-chip-link" dir="ltr" onClick={() => void open(page.host, link)}>
                  {link}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="ce-browser-note">{t.note}</p>
    </div>
  );
}
