import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { data } from "./data";
import { getSpaceText } from "./i18n/types";

/** Salle Espace et découvertes : ses données et ses textes. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getSpaceText(locale);
  return { data, text };
}
