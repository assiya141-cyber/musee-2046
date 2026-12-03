import type { Locale } from "@/i18n/config";

import { DocumentBody } from "./hall-text-version";
import { exhibitionUiTexts } from "./i18n";
import { SteleDialog } from "./stele-dialog";
import { steleDialogId } from "./stele-card";
import type { HallDocument } from "./types";

/**
 * The panels the steles open: each exhibition in full (all its parts and
 * sources, as approved), in a modal dialog. In a language the hall is not
 * yet translated into, the French text, marked as such.
 */
export function StelePanels({ locale, doc, inFrench }: { locale: Locale; doc: HallDocument; inFrench: boolean }) {
  const ui = exhibitionUiTexts[locale];
  return (
    <>
      {doc.exhibits.map((ex) => {
        const titleId = `${steleDialogId(ex.id)}-title`;
        return (
          <SteleDialog key={ex.id} id={steleDialogId(ex.id)} labelledBy={titleId} lang={inFrench ? "fr" : undefined}>
            <div className="stele-dialog-inner">
              <form method="dialog" className="stele-dialog-close" lang={inFrench ? locale : undefined} dir={inFrench && locale === "ar" ? "rtl" : undefined}>
                <button type="submit" className="hall-corner">
                  <span aria-hidden>×</span>
                  {ui.steles.close}
                </button>
              </form>
              <header className="header-rule pb-7">
                <p className="font-latin text-gold text-[clamp(2rem,3vw,3rem)] leading-none">{ex.number}</p>
                <h2 id={titleId} className="type-hall-title mt-4 text-ivory">
                  {ex.title}
                </h2>
                <p className="type-small mt-4 text-muted">{ex.meta}</p>
                {inFrench && (
                  <p className="type-small mt-3 text-gold-light" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
                    {ui.steles.inFrench}
                  </p>
                )}
              </header>
              <DocumentBody ex={ex} ui={ui} level={3} />
            </div>
          </SteleDialog>
        );
      })}
    </>
  );
}
