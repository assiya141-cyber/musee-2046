import type { HallId } from "@/i18n/types";

/**
 * The six halls' addresses, under /[lang]/collections/ (approved names).
 * Each has its own folder there (ia/, espace/, …): fixed routes, so no
 * dynamic segment competes with them or with [...missing].
 */
export const hallSlugs: Record<HallId, string> = {
  ai: "ia",
  space: "espace",
  medicine: "medecine",
  environment: "environnement",
  "future-inventions": "inventions",
  humanity: "humanite",
};

export const hallPath = (id: HallId) => `/collections/${hallSlugs[id]}`;
