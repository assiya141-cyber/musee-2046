import type { Locale } from "@/i18n/config";

import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";
import type { AmbientTexts } from "./types";

export const ambientTexts: Record<Locale, AmbientTexts> = { fr, en, ar };
