import type { RoomData, RoomWork } from "../_room/types";

import hassabisJumper from "../../../../../public/images/salles/ia/hassabis-jumper.webp";
import hinton from "../../../../../public/images/salles/ia/hinton.webp";
import lee from "../../../../../public/images/salles/ia/lee.webp";
import sutskeverAltman from "../../../../../public/images/salles/ia/sutskever-altman.webp";

/**
 * Salle de l'IA (modèle commun : ../_room/types.ts). Quatre histoires réelles
 * avec une photo de Wikimedia Commons, deux souvenirs du futur avec un objet 3D.
 * Sources et fiches Commons ouvertes et vérifiées le 2 décembre 2026
 * (voir ../CLAUDE.md). Les photos ont seulement été redimensionnées et
 * converties en WebP.
 */

const CC_BY_SA_4 = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr" };

const works = [
  {
    id: "alexnet",
    year: 2012,
    era: "real",
    source: {
      name: "Krizhevsky, Sutskever, Hinton — NeurIPS 2012",
      url: "https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html",
    },
    photo: {
      src: hinton,
      author: "Arthur Petron",
      ...CC_BY_SA_4,
      page: "https://commons.wikimedia.org/wiki/File:Geoffrey_E._Hinton,_2024_Nobel_Prize_Laureate_in_Physics_(cropped1).jpg",
      position: "50% 30%",
    },
  },
  {
    id: "alphago",
    year: 2016,
    era: "real",
    source: { name: "Google DeepMind — AlphaGo", url: "https://deepmind.google/research/breakthroughs/alphago/" },
    photo: {
      src: lee,
      author: "LG Electronics",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Lee_Se-Dol.jpg",
      position: "45% 15%",
    },
  },
  {
    id: "alphafold",
    year: 2020,
    era: "real",
    source: { name: "Google DeepMind — AlphaFold", url: "https://deepmind.google/science/alphafold/" },
    photo: {
      src: hassabisJumper,
      author: "Jennifer 8. Lee",
      ...CC_BY_SA_4,
      page: "https://commons.wikimedia.org/wiki/File:Demis_Hassabis_and_John_Jumper_at_2024_Nobel_Prize_Conference_4.jpg",
      position: "45% 40%",
    },
  },
  {
    id: "chatgpt",
    year: 2022,
    era: "real",
    source: { name: "TIME — 2023", url: "https://time.com/6253615/chatgpt-fastest-growing/" },
    photo: {
      src: sutskeverAltman,
      author: "Eladkarmel",
      ...CC_BY_SA_4,
      page: "https://commons.wikimedia.org/wiki/File:Ilya_Sutskever_and_Sam_Altman_in_TAU.jpg",
      position: "62% 62%",
    },
  },
  {
    id: "agents",
    year: 2029,
    era: "future",
    source: { name: "METR — 2025", url: "https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/" },
    shape: "knot",
    certainty: "possible",
  },
  {
    id: "travail",
    year: 2031,
    era: "future",
    source: {
      name: "OIT / ILO–NASK — 2025",
      url: "https://www.ilo.org/resource/news/one-four-jobs-risk-being-transformed-genai-new-ilo%E2%80%93nask-global-index-shows",
    },
    shape: "rings",
    certainty: "probable",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "alphago", shape: "network" } as const satisfies RoomData;
