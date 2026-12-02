import type { RoomData, RoomWork } from "../_room/types";

import charpentierDoudna from "../../../../../public/images/salles/medicine/charpentier-doudna.webp";
import foldscope from "../../../../../public/images/salles/medicine/foldscope.webp";
import karikoWeissman from "../../../../../public/images/salles/medicine/kariko-weissman.webp";
import paludisme from "../../../../../public/images/salles/medicine/paludisme.webp";

/**
 * Salle Médecine et technologie (modèle commun : ../_room/types.ts). Quatre
 * histoires réelles avec une photo de Wikimedia Commons, deux souvenirs du
 * futur avec un objet 3D. Sources et fiches Commons ouvertes et vérifiées le
 * 2 décembre 2026 (voir ../CLAUDE.md). Les photos ont seulement été
 * redimensionnées et converties en WebP ; celle de Karikó et Weissman a aussi
 * été recadrée.
 */

const works = [
  {
    id: "crispr",
    year: 2012,
    era: "real",
    source: { name: "Prix Nobel de chimie — 2020", url: "https://www.nobelprize.org/prizes/chemistry/2020/press-release/" },
    photo: {
      src: charpentierDoudna,
      author: "Bianca Fioretti (Hallbauer & Fioretti) ; Duncan Hull et The Royal Society",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Emmanuelle_Charpentier_and_Jennifer_Doudna.jpg",
      position: "50% 35%",
    },
  },
  {
    id: "foldscope",
    year: 2014,
    era: "real",
    source: {
      name: "Cybulski, Clements, Prakash — PLOS ONE 2014",
      url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0098781",
    },
    photo: {
      src: foldscope,
      author: "Arpan Basu Chowdhury",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:IA_ARPAN_BASU_CHOWDHURY_Foldscope_-_A_revolutionary_Microscope.jpg",
      position: "62% 40%",
    },
  },
  {
    id: "arn-messager",
    year: 2020,
    era: "real",
    source: { name: "Prix Nobel de médecine — 2023", url: "https://www.nobelprize.org/prizes/medicine/2023/press-release/" },
    photo: {
      src: karikoWeissman,
      author: "US Embassy Sweden",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:US_Embassy_Sweden_2023_Nobel_Reception_(53389192872).jpg",
      position: "45% 25%",
    },
  },
  {
    id: "vaccin-paludisme",
    year: 2021,
    era: "real",
    source: {
      name: "OMS — 2021",
      url: "https://www.who.int/news/item/06-10-2021-who-recommends-groundbreaking-malaria-vaccine-for-children-at-risk",
    },
    photo: {
      src: paludisme,
      author: "GHTC",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:RTS,S_bring_your_child_for_malaria_vaccination.jpg",
      position: "40% 50%",
    },
  },
  {
    id: "antibiotiques",
    year: 2034,
    era: "future",
    source: {
      name: "CIDRAP — 2024 (étude GRAM, The Lancet)",
      url: "https://www.cidrap.umn.edu/antimicrobial-stewardship/study-forecasts-more-39-million-deaths-antimicrobial-resistance-2050",
    },
    shape: "crystal",
    certainty: "possible",
  },
  {
    id: "fin-paludisme",
    year: 2045,
    era: "future",
    source: { name: "UCSF / The Lancet — 2019", url: "https://globalhealthsciences.ucsf.edu/?p=439" },
    shape: "globe",
    certainty: "speculative",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "arn-messager", shape: "helix" } as const satisfies RoomData;
