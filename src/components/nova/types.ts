import type { HallId } from "@/i18n/types";

/**
 * What NOVA knows about the museum, handed over by the page (plain data,
 * so it crosses from the server to the browser). Every fact she says comes
 * from here, that is from the approved texts: she invents nothing.
 */

/** One hall, as NOVA presents it (texts of the shared dictionary). */
export type NovaHall = {
  id: HallId;
  title: string;
  description: string;
  highlights: readonly string[];
  /** The hall's page, e.g. /fr/collections/medecine. */
  href: string;
};

/** One exhibition of the hall's text version (its anchor, number and title). */
export type NovaExhibit = { id: string; number: string; title: string };

/** Where the visitor is: the rotunda, or one hall (and what its text version holds in this language). */
export type NovaPlace =
  | { kind: "rotunda" }
  | {
      kind: "hall";
      id: HallId;
      /** The hall's exhibitions in this language (empty when not available). */
      exhibits: NovaExhibit[];
      /** ready: texts in this language · translating: French only for now · preparing: not written yet. */
      text: "ready" | "translating" | "preparing";
    };
