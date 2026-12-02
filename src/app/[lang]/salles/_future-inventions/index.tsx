import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { data } from "./data";
import { getFutureInventionsText } from "./i18n/types";

/** Salle des inventions du futur : ses données et ses textes. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getFutureInventionsText(locale);
  return { data, text };
}
