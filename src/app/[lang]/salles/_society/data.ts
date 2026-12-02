import type { RoomData, RoomWork } from "../_room/types";

import khan from "../../../../../public/images/salles/society/khan.webp";
import malala from "../../../../../public/images/salles/society/malala.webp";
import mpesa from "../../../../../public/images/salles/society/mpesa.webp";
import okolloh from "../../../../../public/images/salles/society/okolloh.webp";

/**
 * Salle Humanité et Société (modèle commun : ../_room/types.ts). Quatre
 * histoires réelles avec une photo de Wikimedia Commons, deux souvenirs du
 * futur avec un objet 3D. Sources et fiches Commons ouvertes et vérifiées le
 * 2 décembre 2026 (voir ../CLAUDE.md). Les photos ont seulement été
 * redimensionnées et converties en WebP.
 */

const CC_BY_2 = { license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.fr" };
const CC_BY_SA_2 = { license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/deed.fr" };

const works = [
  {
    id: "khan",
    year: 2006,
    era: "real",
    source: { name: "Stanford GSE — 2017", url: "https://ed.stanford.edu/news/how-sal-khan-launched-revolution-online-learning" },
    photo: {
      src: khan,
      author: "Steve Jurvetson",
      ...CC_BY_2,
      page: "https://commons.wikimedia.org/wiki/File:Salman_Khan_TED_2011.jpg",
      position: "50% 18%",
    },
  },
  {
    id: "mpesa",
    year: 2007,
    era: "real",
    source: { name: "MIT News — 2016", url: "https://news.mit.edu/2016/mobile-money-kenyans-out-poverty-1208" },
    photo: {
      src: mpesa,
      author: "Fiona Graham",
      ...CC_BY_SA_2,
      page: "https://commons.wikimedia.org/wiki/File:M-PESA_mobile_money_and_Equity_agent,_Nairobi,_Kenya.jpg",
      position: "42% 45%",
    },
  },
  {
    id: "ushahidi",
    year: 2008,
    era: "real",
    source: {
      name: "Knowledge at Wharton — 2013",
      url: "https://knowledge.wharton.upenn.edu/article/ushahidi-the-african-software-platform-helping-victims-in-global-emergencies/",
    },
    photo: {
      src: okolloh,
      author: "moblogdci (Flickr)",
      ...CC_BY_SA_2,
      page: "https://commons.wikimedia.org/wiki/File:Ory_Okolloh,_Sept._2006.jpg",
      position: "55% 45%",
    },
  },
  {
    id: "malala",
    year: 2014,
    era: "real",
    source: { name: "NobelPrize.org — 2014", url: "https://www.nobelprize.org/prizes/peace/2014/yousafzai/facts/" },
    photo: {
      src: malala,
      author: "Claude Truong-Ngoc",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.fr",
      page: "https://commons.wikimedia.org/wiki/File:Malala_Yousafzai_par_Claude_Truong-Ngoc_novembre_2013.jpg",
      position: "50% 40%",
    },
  },
  {
    id: "internet",
    year: 2038,
    era: "future",
    source: { name: "UIT / ITU — 2025", url: "https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-use" },
    shape: "globe",
    certainty: "possible",
  },
  {
    id: "pauvrete",
    year: 2044,
    era: "future",
    source: { name: "Banque mondiale — 2026", url: "https://www.worldbank.org/3pr" },
    shape: "helix",
    certainty: "speculative",
  },
] as const satisfies readonly RoomWork[];

export const data = { works, featured: "malala", shape: "rings" } as const satisfies RoomData;
