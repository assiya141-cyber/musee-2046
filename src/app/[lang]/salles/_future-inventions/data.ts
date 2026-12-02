import type { RoomData, RoomWork } from "../_room/types";

import bowyer from "../../../../../public/images/salles/future-inventions/bowyer.webp";
import nifChamber from "../../../../../public/images/salles/future-inventions/nif-chamber.webp";
import upton from "../../../../../public/images/salles/future-inventions/upton.webp";
import vanAbel from "../../../../../public/images/salles/future-inventions/van-abel.webp";

/**
 * Salle des inventions du futur (modèle commun : ../_room/types.ts). Quatre
 * histoires réelles avec une photo de Wikimedia Commons, deux souvenirs du
 * futur avec un objet 3D. Sources et fiches Commons ouvertes et vérifiées le
 * 2 décembre 2026 (voir ../CLAUDE.md). Les photos ont seulement été
 * redimensionnées et converties en WebP.
 */

const CC_BY_SA_2 = { license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/deed.fr" };

const works = [
  {
    id: "reprap",
    year: 2008,
    era: "real",
    source: { name: "Université de Bath, via ScienceDaily — 2008", url: "https://www.sciencedaily.com/releases/2008/06/080605211522.htm" },
    photo: {
      src: bowyer,
      author: "devopstom",
      ...CC_BY_SA_2,
      page: "https://commons.wikimedia.org/wiki/File:Adrian_Bowyer_(3200519786)_(cropped).jpg",
      position: "50% 30%",
    },
  },
  {
    id: "raspberry-pi",
    year: 2012,
    era: "real",
    source: { name: "Université de Cambridge — 2022", url: "https://www.eng.cam.ac.uk/node/6546" },
    photo: {
      src: upton,
      author: "Trevor Johnson",
      ...CC_BY_SA_2,
      page: "https://commons.wikimedia.org/wiki/File:Eben_Upton_2012.jpg",
      position: "58% 45%",
    },
  },
  {
    id: "fairphone",
    year: 2013,
    era: "real",
    source: { name: "Waag — 2013", url: "https://waag.org/en/article/activist-makers-breakthrough-fairphone" },
    photo: {
      src: vanAbel,
      author: "NEXT Conference (Dan Taylor, Heisenberg Media)",
      license: "CC BY 2.5",
      licenseUrl: "https://creativecommons.org/licenses/by/2.5/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Bas_van_Abel_(2014).jpg",
      position: "50% 30%",
    },
  },
  {
    id: "fusion-nif",
    year: 2022,
    era: "real",
    source: {
      name: "Lawrence Livermore National Laboratory — 2022",
      url: "https://www.llnl.gov/article/49306/lawrence-livermore-national-laboratory-achieves-fusion-ignition",
    },
    photo: {
      src: nifChamber,
      author: "Lawrence Livermore National Security (Philip Saltonstall)",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Worker_inside_the_target_chamber_of_the_National_Ignition_Facility.jpg",
      position: "40% 70%",
    },
  },
  {
    id: "batteries",
    year: 2030,
    era: "future",
    source: {
      name: "AIE / IEA — 2024",
      url: "https://www.iea.org/news/rapid-expansion-of-batteries-will-be-crucial-to-meet-climate-and-energy-security-goals-set-at-cop28",
    },
    shape: "orbit",
    certainty: "possible",
  },
  {
    id: "iter",
    year: 2039,
    era: "future",
    source: { name: "ITER — FAQ", url: "https://www.iter.org/faqs" },
    shape: "rings",
    certainty: "possible",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "fusion-nif", shape: "crystal" } as const satisfies RoomData;
