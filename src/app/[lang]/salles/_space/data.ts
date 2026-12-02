import type { RoomData, RoomWork } from "../_room/types";

import bouman from "../../../../../public/images/salles/space/bouman.webp";
import rosettaEquipe from "../../../../../public/images/salles/space/rosetta-equipe.webp";
import vanArkel from "../../../../../public/images/salles/space/van-arkel.webp";
import weiss from "../../../../../public/images/salles/space/weiss.webp";

/**
 * Salle Espace et découvertes (modèle commun : ../_room/types.ts). Quatre
 * histoires réelles avec une photo de Wikimedia Commons, deux souvenirs du
 * futur avec un objet 3D. Sources et fiches Commons ouvertes et vérifiées le
 * 2 décembre 2026 (voir ../CLAUDE.md). Les photos ont seulement été
 * redimensionnées et converties en WebP.
 */

const works = [
  {
    id: "galaxy-zoo",
    year: 2007,
    era: "real",
    source: { name: "NASA — Hubble", url: "https://science.nasa.gov/missions/hubble/hubble-zooms-in-on-a-space-oddity/" },
    photo: {
      src: vanArkel,
      author: "Vysotsky",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:HannyvanArkel.JPG",
      position: "66% 35%",
    },
  },
  {
    id: "philae",
    year: 2014,
    era: "real",
    source: {
      name: "ESA — 2014",
      url: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Three_touchdowns_for_Rosetta_s_lander",
    },
    photo: {
      src: rosettaEquipe,
      author: "ESA / S. Bierwald",
      license: "CC BY-SA 3.0 IGO",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/igo/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Rosetta_Flight_Control_Team_ESA15412470.jpeg",
      position: "45% 40%",
    },
  },
  {
    id: "ondes-gravitationnelles",
    year: 2015,
    era: "real",
    source: { name: "LIGO Caltech — 2016", url: "https://www.ligo.caltech.edu/news/ligo20160211" },
    photo: {
      src: weiss,
      author: "US Embassy Sweden",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Nobel_6_Dec_2017_007_copy_(38174207634).jpg",
      position: "35% 40%",
    },
  },
  {
    id: "trou-noir",
    year: 2019,
    era: "real",
    source: { name: "ESO — 2019", url: "https://www.eso.org/public/news/eso1907/" },
    photo: {
      src: bouman,
      author: "NSF",
      license: "Domaine public",
      licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Katie_Bouman_answers_questions_about_the_Event_Horizon_Telescope_project.jpg",
      position: "50% 30%",
    },
  },
  {
    id: "elt",
    year: 2030,
    era: "future",
    source: { name: "ESO — ELT", url: "https://elt.eso.org/about/timeline/" },
    shape: "crystal",
    certainty: "probable",
  },
  {
    id: "base-lunaire",
    year: 2032,
    era: "future",
    source: { name: "NASA — Moon Base", url: "https://www.nasa.gov/moon-base-frequently-asked-questions/" },
    shape: "globe",
    certainty: "possible",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "trou-noir", shape: "orbit" } as const satisfies RoomData;
