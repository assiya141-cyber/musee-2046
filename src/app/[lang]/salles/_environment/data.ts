import type { RoomData, RoomWork } from "../_room/types";

import cop21 from "../../../../../public/images/salles/environment/cop21.webp";
import miyasaka from "../../../../../public/images/salles/environment/miyasaka.webp";
import pet from "../../../../../public/images/salles/environment/pet.webp";
import solarImpulse from "../../../../../public/images/salles/environment/solar-impulse.webp";

/**
 * Salle Environnement et énergie (modèle commun : ../_room/types.ts). Quatre
 * histoires réelles avec une photo de Wikimedia Commons, deux souvenirs du
 * futur avec un objet 3D. Sources et fiches Commons ouvertes et vérifiées le
 * 2 décembre 2026 (voir ../CLAUDE.md). Les photos ont seulement été
 * redimensionnées et converties en WebP.
 */

const works = [
  {
    id: "perovskite",
    year: 2009,
    era: "real",
    source: {
      name: "JST (agence japonaise de la recherche) — 2017",
      url: "https://www.jst.go.jp/EN/achievements/research/pdf/tsutomu_miyasaka2017.pdf",
    },
    photo: {
      src: miyasaka,
      author: "文部科学省 (ministère japonais de l’Éducation et des Sciences, MEXT)",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Tsutomu_Miyasaka_202611.jpg",
      position: "50% 35%",
    },
  },
  {
    id: "accord-paris",
    year: 2015,
    era: "real",
    source: { name: "ONU — Accord de Paris (2015)", url: "https://legal.un.org/avl/ha/pa/pa.html" },
    photo: {
      src: cop21,
      author: "UNclimatechange",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Adoption_of_the_Paris_Agreement_(26122982356).jpg",
      position: "55% 40%",
    },
  },
  {
    id: "bacterie-plastique",
    year: 2016,
    era: "real",
    source: {
      name: "PBS NewsHour — 2016",
      url: "https://www.pbs.org/newshour/science/these-plastic-munching-bacteria-can-degrade-soda-bottles-in-weeks",
    },
    photo: {
      src: pet,
      author: "Michal Maňas",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Bales_of_PET_bottles.jpg",
      position: "50% 55%",
    },
  },
  {
    id: "solar-impulse",
    year: 2016,
    era: "real",
    source: {
      name: "Physics Today — 2016",
      url: "https://physicstoday.aip.org/news/solar-impulse-completes-first-solar-powered-round-the-world-flight",
    },
    photo: {
      src: solarImpulse,
      author: "Milko Vuille",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Solar_Impulse_SI2_pilote_Bertrand_Piccard_Payerne_November_2014.jpg",
      position: "60% 55%",
    },
  },
  {
    id: "solaire",
    year: 2033,
    era: "future",
    source: {
      name: "Carbon Brief, d’après l’AIE — 2024",
      url: "https://www.carbonbrief.org/analysis-solar-surge-will-send-coal-power-tumbling-by-2030-iea-data-reveals",
    },
    shape: "crystal",
    certainty: "probable",
  },
  {
    id: "ozone",
    year: 2040,
    era: "future",
    source: {
      name: "OMM / PNUE — 2023",
      url: "https://wmo.int/news/media-centre/ozone-layer-recovery-track-helping-avoid-global-warming-05degc",
    },
    shape: "rings",
    certainty: "probable",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "accord-paris", shape: "globe" } as const satisfies RoomData;
