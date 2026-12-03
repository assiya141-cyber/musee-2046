/**
 * Content of one hall page (approved texts, one file per language).
 * Inline marks inside any string: *italique* and **gras** (see RichText).
 */

/** A bullet: an optional bold lead ("Le prix Nobel."), its text, and sub-points. */
export type ExhibitItem = { lead?: string; text?: string; sub?: string[] };

export type Exhibit = {
  /** Anchor id, e.g. "expo-3-1". */
  id: string;
  number: string;
  title: string;
  /** Type · date · people, under the title. */
  meta: string;
  intro: string;
  established: ExhibitItem[];
  people: ExhibitItem[];
  timeline: { date: string; event: string }[];
  kinds: ExhibitItem[];
  meaning: string;
  nuances: ExhibitItem[];
  sources: { label: string; href: string }[];
};

export type HallContent = {
  exhibits: Exhibit[];
};

/*
 * A hall whose approved texts have their own parts (Hall 1: "L'histoire",
 * "L'étude", tables with a "Chiffres" column…): kept as written, part by
 * part, instead of being forced into the fields above.
 */

export type DocBlock = { p: string } | { list: string[] } | { table: { head: string[]; rows: string[][] } };

export type DocSection = { title: string; blocks: DocBlock[] };

export type ExhibitDocument = {
  /** Anchor id, e.g. "expo-1-1". */
  id: string;
  number: string;
  title: string;
  /** Type · date · place, under the title. */
  meta: string;
  sections: DocSection[];
  sources: { label: string; href: string }[];
};

export type HallDocument = {
  exhibits: ExhibitDocument[];
};
