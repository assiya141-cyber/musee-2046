import type { Locale } from "@/i18n/config";

import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";
import type { NovaTexts } from "./types";

export const novaTexts: Record<Locale, NovaTexts> = { fr, en, ar };
