import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { data } from "./data";
import { getMedicineText } from "./i18n/types";

/** Salle Médecine et technologie : ses données et ses textes. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getMedicineText(locale);
  return { data, text };
}
