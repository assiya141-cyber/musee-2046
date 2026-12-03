import type { HallDocument } from "@/components/exhibition/types";
import type { Locale } from "@/i18n/config";

import ar from "./ar";
import en from "./en";
import fr from "./fr";

export const iaContent: Record<Locale, HallDocument | null> = { fr, ar, en };
