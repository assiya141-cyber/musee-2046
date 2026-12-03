import type { Locale } from "@/i18n/config";

import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";
import type { ExhibitionUiTexts } from "./types";

export const exhibitionUiTexts: Record<Locale, ExhibitionUiTexts> = { fr, en, ar };
