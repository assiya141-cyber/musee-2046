import type { HallId } from "@/i18n/types";

/**
 * What NOVA knows about the museum, handed over by the page (plain data,
 * so it crosses from the server to the browser). Every fact she says comes
 * from here, that is from the team's approved texts: she invents nothing.
 */

/** One hall, as NOVA presents it (texts of the shared dictionary). */
export type NovaHall = {
  id: HallId;
  title: string;
  description: string;
  highlights: readonly string[];
  /** The hall's page (the team's hallHref: its corridor of pieces, or its room), as its display links to it. */
  href: string;
  /** Its memories of the future (the team's memory ids): what NOVA counts, never changes. */
  memoryIds: readonly string[];
};

/**
 * One exhibition or piece NOVA can lead to: in a room, an anchor of its
 * text version (`href`); in a corridor, a piece of the corridor (`kind`),
 * reached through the corridor's own button for it.
 */
export type NovaExhibit = { id: string; number: string; title: string; href?: string; kind?: "archive" | "futur" };

/** Where the visitor is: the main hall, or one hall (its room or its corridor). */
export type NovaPlace =
  | { kind: "rotunda" }
  | {
      kind: "hall";
      id: HallId;
      /** room: /collections/<slug> (3D room, steles, text version) · corridor: /salle/<id> (pieces). */
      route: "room" | "corridor";
      /** What she can lead to in this language (empty when not available). */
      exhibits: NovaExhibit[];
      /** ready: texts in this language · translating: French only for now · preparing: not written yet. */
      text: "ready" | "translating" | "preparing";
      /** The team's tag words (corridor), as on the pieces. */
      tags?: { archive: string; futur: string };
      /** The hall's text version, on its own page (corridor: the team's textsHref), if it has one. */
      textsHref?: string;
    };
