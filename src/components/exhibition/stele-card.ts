import type { HallDocument } from "./types";

/** What a stele shows on its pane: approved words only, taken as they are from the exhibition. */
export type SteleCard = {
  id: string;
  number: string;
  /** Innovation, invention or discovery (the first part of the exhibition's line of details). */
  kind: string;
  /** Its date (the second part). */
  date: string;
  title: string;
  /** The exhibition's introduction, word for word. */
  intro: string;
};

export const steleDialogId = (exhibitId: string) => `stele-${exhibitId}`;

/** The four steles' words: from each exhibition's details line and its "Introduction" (its first part). */
export function steleCards(doc: HallDocument): SteleCard[] {
  return doc.exhibits.map((ex) => {
    const [kind = "", date = ""] = ex.meta.split(" · ");
    const first = ex.sections[0]?.blocks[0];
    return { id: ex.id, number: ex.number, kind, date, title: ex.title, intro: first && "p" in first ? first.p : "" };
  });
}
