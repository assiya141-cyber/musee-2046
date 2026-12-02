import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { data } from "./data";
import { getSocietyText } from "./i18n/types";

/** Salle Humanité et Société : ses données et ses textes. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getSocietyText(locale);
  return { data, text };
}
