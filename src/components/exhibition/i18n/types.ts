/** Interface texts of a hall page (headings, links), shared by every hall. */
export type ExhibitionUiTexts = {
  hallLabel: (n: number) => string;
  lead: string;
  tocLabel: string;
  backToMuseum: string;
  sections: {
    established: string;
    people: string;
    timeline: string;
    date: string;
    event: string;
    kinds: string;
    meaning: string;
    nuances: string;
    sources: (count: number) => string;
  };
  newTab: string;
  pending: { title: string; text: string; readInFrench: string };
  /** The hall as a 3D room, and its accessible text version below it. */
  room: {
    /** What the 3D view is, for screen readers. */
    sceneLabel: (hall: string) => string;
    backToHall: string;
    textVersion: string;
    textLead: string;
    backToRoom: string;
    /** A hall whose exhibitions are not written yet. */
    preparing: { title: string; text: string };
  };
  /** The steles of a hall's room (Hall 1), and the panel each one opens. */
  steles: {
    /** For screen readers: the group of steles. */
    label: string;
    /** The call to open a stele, on it. */
    discover: string;
    close: string;
    /** Shown on a stele and its panel when the texts are only in French. */
    inFrench: string;
  };
};
