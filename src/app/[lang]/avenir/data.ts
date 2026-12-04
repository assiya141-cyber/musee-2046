/**
 * Données de la page de fin « Le futur commence maintenant » (/[lang]/avenir).
 * Les textes (FR, AR, EN) sont dans ./i18n/ ; ici : identifiants, années, liens.
 * Sources consultées le 3 décembre 2026.
 */

import type { Locale } from "@/i18n/config";

import { salleIds, type SalleId } from "../salles/data";

export type Source = { name: string; url: string };

/* ── 2. « Quel monde voulons-nous en 2046 ? » ─────────────────────────────
 * Un souvenir du futur par salle (repris des vitrines des salles), relié
 * à l'un des 17 Objectifs de développement durable de l'ONU (ODD). */
export const memoryIds = salleIds;
export type MemoryId = SalleId;

export const memories: Record<MemoryId, { year: number; sdg: number; source: Source }> = {
  ai: {
    year: 2031,
    sdg: 8,
    source: {
      name: "OIT / ILO–NASK — 2025",
      url: "https://www.ilo.org/resource/news/one-four-jobs-risk-being-transformed-genai-new-ilo%E2%80%93nask-global-index-shows",
    },
  },
  space: { year: 2032, sdg: 9, source: { name: "NASA — Moon Base", url: "https://www.nasa.gov/moon-base-frequently-asked-questions/" } },
  medicine: { year: 2045, sdg: 3, source: { name: "UCSF / The Lancet — 2019", url: "https://globalhealthsciences.ucsf.edu/?p=439" } },
  environment: {
    year: 2040,
    sdg: 13,
    source: {
      name: "OMM / PNUE — 2023",
      url: "https://wmo.int/news/media-centre/ozone-layer-recovery-track-helping-avoid-global-warming-05degc",
    },
  },
  "future-inventions": { year: 2039, sdg: 7, source: { name: "ITER — FAQ", url: "https://www.iter.org/faqs" } },
  society: { year: 2044, sdg: 1, source: { name: "Banque mondiale — 2026", url: "https://www.worldbank.org/3pr" } },
};

/** « Aujourd'hui » : la source du fait réel affiché sous chaque souvenir (vérifiés le 3 décembre 2026). */
export const memoryToday: Record<MemoryId, Source> = {
  ai: memories.ai.source,
  space: memories.space.source,
  medicine: { name: "OMS / WHO — World Malaria Report 2023", url: "https://www.who.int/teams/global-malaria-programme/reports/world-malaria-report-2023" },
  environment: memories.environment.source,
  "future-inventions": memories["future-inventions"].source,
  society: {
    name: "Banque mondiale / World Bank — 2022",
    url: "https://www.worldbank.org/en/publication/poverty-and-shared-prosperity-2022",
  },
};

/** Les souvenirs dans l'ordre des ODD (1, 3, 7, 8, 9, 13) : l'ordre de lecture du vote. */
export const memoryIdsBySdg: readonly MemoryId[] = [...memoryIds].sort((a, b) => memories[a].sdg - memories[b].sdg);

/** Les 17 ODD, page officielle de l'ONU dans la langue du visiteur. */
export const sdgSource: Record<Locale, Source> = {
  fr: { name: "ONU — Objectifs de développement durable", url: "https://www.un.org/sustainabledevelopment/fr/objectifs-de-developpement-durable/" },
  ar: { name: "الأمم المتحدة — أهداف التنمية المستدامة", url: "https://www.un.org/sustainabledevelopment/ar/sustainable-development-goals/" },
  en: { name: "UN — Sustainable Development Goals", url: "https://www.un.org/sustainabledevelopment/sustainable-development-goals/" },
};

/* ── 3. « Comment construire ce futur ? » ─────────────────────────────────
 * Les cinq sources d'avancées citées par le sujet de la Nuit de l'Info,
 * chacune avec un exemple réel. */
export const builderIds = ["scientists", "lepine", "collectives", "teams", "chance"] as const;
export type BuilderId = (typeof builderIds)[number];

export const builders: Record<BuilderId, { year: number; source: Source }> = {
  scientists: {
    year: 2010,
    source: { name: "Nobel Prize — communiqué 2010", url: "https://www.nobelprize.org/prizes/physics/2010/press-release/" },
  },
  lepine: {
    year: 2023,
    source: {
      name: "L’info durable — 7 mai 2023",
      url: "https://www.linfodurable.fr/le-concours-lepine-recompense-un-systeme-de-freinage-de-fauteuils-roulants-38317",
    },
  },
  collectives: {
    year: 2011,
    source: { name: "University of Washington — 2011", url: "https://www.washington.edu/news/2011/09/19/gamers-succeed-where-scientists-fail" },
  },
  teams: { year: 2019, source: { name: "ESO — eso1907, 2019", url: "https://www.eso.org/public/news/eso1907/" } },
  chance: {
    year: 2018,
    source: { name: "ScienceDaily, d’après l’université de Portsmouth — 2018", url: "https://www.sciencedaily.com/releases/2018/04/180416155619.htm" },
  },
};

/* ── 4. « Choisissez votre mission » ───────────────────────────────────── */
export const missionIds = ["code", "wikipedia", "opensource", "digital", "greenwall"] as const;
export type MissionId = (typeof missionIds)[number];

export function isMissionId(value: unknown): value is MissionId {
  return typeof value === "string" && (missionIds as readonly string[]).includes(value);
}

/** Un lien par mission ; certains changent selon la langue. */
export const missionLinks: Record<MissionId, Record<Locale, string>> = {
  code: {
    fr: "https://scratch.mit.edu/",
    ar: "https://scratch.mit.edu/",
    en: "https://scratch.mit.edu/",
  },
  wikipedia: {
    fr: "https://fr.wikipedia.org/wiki/Aide:Premiers_pas",
    ar: "https://ar.wikipedia.org/",
    en: "https://en.wikipedia.org/wiki/Help:Introduction",
  },
  opensource: {
    fr: "https://github.com/firstcontributions/first-contributions",
    ar: "https://github.com/firstcontributions/first-contributions",
    en: "https://github.com/firstcontributions/first-contributions",
  },
  digital: {
    fr: "https://librairie.ademe.fr/ged/6555/guide-en-route-vers-sobriete-numerique-202209.pdf",
    ar: "https://librairie.ademe.fr/ged/6555/guide-en-route-vers-sobriete-numerique-202209.pdf",
    en: "https://librairie.ademe.fr/ged/6555/guide-en-route-vers-sobriete-numerique-202209.pdf",
  },
  greenwall: {
    fr: "https://www.unccd.int/our-work/ggwi",
    ar: "https://www.unccd.int/our-work/ggwi",
    en: "https://www.unccd.int/our-work/ggwi",
  },
};

/** Longueur maximale du message de la capsule temporelle. */
export const CAPSULE_MAX = 280;

/** Date de consultation des sources (affichée dans « Sources »). */
export const SOURCES_CHECKED = "2026-12-03";
