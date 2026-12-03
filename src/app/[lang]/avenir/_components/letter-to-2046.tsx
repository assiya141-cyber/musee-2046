"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import type { LetterTexts } from "../i18n/types";

/**
 * « Ma lettre à 2046 » : le visiteur écrit une idée, puis la télécharge ou l'imprime.
 * Rien n'est envoyé ni enregistré (pas de serveur, pas de stockage dans le navigateur).
 */
export function LetterTo2046({ t, intlLocale, max }: { t: LetterTexts; intlLocale: string; max: number }) {
  const id = useId();
  const ideaRef = useRef<HTMLTextAreaElement>(null);
  const [idea, setIdea] = useState("");
  const [signature, setSignature] = useState("");
  const [error, setError] = useState(false);
  const [status, setStatus] = useState("");
  const [printDate, setPrintDate] = useState("");

  const ids = { idea: `${id}-idea`, hint: `${id}-hint`, count: `${id}-count`, error: `${id}-error`, sig: `${id}-sig`, sigHint: `${id}-sig-hint` };
  const today = () => new Intl.DateTimeFormat(intlLocale, { dateStyle: "long" }).format(new Date());

  /** Champ vide : message d'erreur et focus remis dans le champ. */
  const checkFilled = () => {
    if (idea.trim()) return true;
    setError(true);
    setStatus("");
    ideaRef.current?.focus();
    return false;
  };

  const download = () => {
    if (!checkFilled()) return;
    const lines = [t.letterTitle, `${t.writtenOn} ${today()}`, "", idea.trim()];
    if (signature.trim()) lines.push("", `— ${signature.trim()}`);
    // BOM UTF-8 : l'arabe s'affiche correctement dans le Bloc-notes de Windows.
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = t.fileName;
    a.click();
    URL.revokeObjectURL(url);
    setStatus(t.downloaded);
  };

  const print = () => {
    if (!checkFilled()) return;
    setStatus("");
    // La date est calculée au clic (jamais au rendu serveur), puis affichée avant l'impression.
    flushSync(() => setPrintDate(today()));
    window.print();
  };

  const fieldClass =
    "type-body mt-2 w-full rounded-xl border border-gold/45 bg-abyss/60 px-4 py-3 text-ivory transition-colors hover:border-gold/70 focus-visible:border-gold-light aria-[invalid=true]:border-gold-light";

  return (
    <>
      <form onSubmit={(e) => e.preventDefault()} className="print:hidden" noValidate>
        <div className="glass-panel rounded-[1.25rem] p-[clamp(1.25rem,2.5vw,2.25rem)]">
          <p className="type-eyebrow text-gold">{t.promptsLabel}</p>
          <ul className="type-body mt-4 grid gap-2 text-ivory-dim">
            {t.prompts.map((p) => (
              <li key={p} className="flex gap-3">
                <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-gold" />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <label htmlFor={ids.idea} className="type-tagline text-ivory">
              {t.ideaLabel}
            </label>
            <p id={ids.hint} className="type-small mt-1 text-muted">
              {t.ideaHint}
            </p>
            <textarea
              ref={ideaRef}
              id={ids.idea}
              name="idee"
              dir="auto"
              rows={6}
              maxLength={max}
              required
              value={idea}
              onChange={(e) => {
                setIdea(e.target.value);
                if (error && e.target.value.trim()) setError(false);
              }}
              aria-invalid={error}
              aria-describedby={`${ids.hint} ${ids.count} ${ids.error}`}
              className={`${fieldClass} min-h-40 resize-y`}
            />
            <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1">
              <p id={ids.error} aria-live="polite" className="type-small font-semibold text-gold-light">
                {error ? t.emptyError : ""}
              </p>
              <p id={ids.count} className="type-small ms-auto text-muted">
                {t.counter.replace("{count}", String(idea.length)).replace("{max}", String(max))}
              </p>
            </div>
          </div>

          <div className="mt-6 max-w-[28rem]">
            <label htmlFor={ids.sig} className="type-ui text-ivory">
              {t.signatureLabel}
            </label>
            <p id={ids.sigHint} className="type-small mt-1 text-muted">
              {t.signatureHint}
            </p>
            <input
              id={ids.sig}
              name="signature"
              type="text"
              dir="auto"
              autoComplete="nickname"
              maxLength={80}
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              aria-describedby={ids.sigHint}
              className={fieldClass}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={download} className="btn-gold">
              {t.download}
            </button>
            <button
              type="button"
              onClick={print}
              className="type-ui rounded-full border border-gold/55 px-5 py-2.5 text-ivory transition-colors hover:border-gold-light hover:text-gold-light"
            >
              {t.print}
            </button>
          </div>
          <p aria-live="polite" className="type-small mt-4 text-gold-light">
            {status}
          </p>
          <p className="type-small mt-4 text-muted">{t.privacy}</p>
        </div>
      </form>

      {/* Version imprimée : seule la lettre, en noir sur blanc. */}
      <div aria-hidden className="hidden print:block print:bg-white print:text-black">
        <p className="text-2xl font-semibold">{t.letterTitle}</p>
        {printDate && (
          <p className="mt-2">
            {t.writtenOn} {printDate}
          </p>
        )}
        <p dir="auto" className="mt-8 whitespace-pre-wrap text-lg leading-relaxed">
          {idea}
        </p>
        {signature.trim() && (
          <p dir="auto" className="mt-8 text-lg">
            — {signature.trim()}
          </p>
        )}
      </div>
    </>
  );
}
