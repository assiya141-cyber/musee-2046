import type { ItemId, ItemKind, ItemOrigin } from "./i18n/types";

export type Source = { url: string; lang: "fr" | "en" };

export type Item = {
  year: number;
  kind: ItemKind;
  origin: ItemOrigin;
  /** Même ordre que `items[id].sources` dans les fichiers de textes. */
  sources: readonly Source[];
};

/**
 * Faits non traduits de chaque cartel. Tous vérifiés le 2 décembre 2026
 * dans les sources ci-dessous (voir la section « Sources » de la page).
 */
export const items: Record<ItemId, Item> = {
  voorwerp: {
    year: 2007,
    kind: "discovery",
    origin: "chance",
    sources: [
      { url: "https://en.wikipedia.org/wiki/Hanny%27s_Voorwerp", lang: "en" },
      { url: "https://science.nasa.gov/missions/hubble/hubble-zooms-in-on-a-space-oddity", lang: "en" },
    ],
  },
  foldit: {
    year: 2011,
    kind: "discovery",
    origin: "collective",
    sources: [{ url: "https://www.washington.edu/news/2011/09/19/gamers-succeed-where-scientists-fail", lang: "en" }],
  },
  steak: {
    year: 2013,
    kind: "innovation",
    origin: "team",
    sources: [
      { url: "https://www.irishtimes.com/news/world/uk/250-000-hamburger-passes-the-taste-test-1.1485463", lang: "en" },
      { url: "https://www.npr.org/sections/thesalt/2013/08/05/209163204/long-awaited-lab-grown-burger-is-unveiled-in-london", lang: "en" },
    ],
  },
  lepine: {
    year: 2016,
    kind: "invention",
    origin: "lepine",
    sources: [
      {
        url: "https://www.francebleu.fr/infos/faits-divers-justice/un-landais-remporte-le-concours-lepine-avec-son-application-pour-les-diabetiques-1462918527",
        lang: "fr",
      },
      { url: "https://www.futura-sciences.com/sante/actualites/medecine-concours-lepine-2016-e-sante-recompensee-62723/", lang: "fr" },
    ],
  },
  chenille: {
    year: 2017,
    kind: "discovery",
    origin: "chance",
    sources: [
      {
        url: "https://www.cam.ac.uk/research/news/caterpillar-found-to-eat-shopping-bags-suggesting-biodegradable-solution-to-plastic-pollution",
        lang: "en",
      },
    ],
  },
  paperfuge: {
    year: 2017,
    kind: "invention",
    origin: "madScientist",
    sources: [
      { url: "https://news.stanford.edu/stories/2017/01/whirligig-toy-bioengineers-develop-20-cent-hand-powered-blood-centrifuge", lang: "en" },
    ],
  },
  ingenuity: {
    year: 2021,
    kind: "innovation",
    origin: "team",
    sources: [
      { url: "https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/", lang: "en" },
      { url: "https://www.jpl.nasa.gov/images/pia24291-swatch-of-wright-brothers-flyer-1-attached-to-mars-helicopter", lang: "en" },
    ],
  },
};
