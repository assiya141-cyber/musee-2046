import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "../_room/types";
import { ChatgptBars } from "./chatgpt-bars";
import { data } from "./data";
import { getIaText } from "./i18n/types";

/** Salle de l'IA : ses données, ses textes, et l'infographie ChatGPT dans la vitrine. */
export async function load(locale: Locale): Promise<LoadedRoom> {
  const text = await getIaText(locale);
  return { data, text, extras: { chatgpt: <ChatgptBars t={text.chatgptBars} /> } };
}
