import type { ExpoTexts } from "../i18n/types";

/**
 * Numéro d'édition selon la langue : 1re, 18e (exposant) · 1st, 18th · الدورة 18.
 * Les lecteurs d'écran lisent la version texte simple ; la version avec exposant leur est cachée.
 */
export function EditionLabel({ n, t }: { n: number; t: ExpoTexts["timeline"]["edition"] }) {
  const suffix = t.suffix(n);
  const plain = t.wordFirst ? `${t.word} ${n}${suffix}` : `${n}${suffix} ${t.word}`;
  const num = (
    <>
      {n}
      {suffix && (t.superscript ? <sup>{suffix}</sup> : suffix)}
    </>
  );
  return (
    <>
      <span aria-hidden>
        {t.wordFirst ? (
          <>
            {t.word} {num}
          </>
        ) : (
          <>
            {num} {t.word}
          </>
        )}
      </span>
      <span className="sr-only">{plain}</span>
    </>
  );
}
