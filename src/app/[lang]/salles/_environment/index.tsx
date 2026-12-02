import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { data } from "./data";
import { getEnvironmentText } from "./i18n/types";

/** Salle Environnement et énergie : ses données et ses textes. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getEnvironmentText(locale);
  return { data, text };
}
