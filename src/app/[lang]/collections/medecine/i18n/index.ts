import type { HallContent } from "@/components/exhibition/types";
import type { Locale } from "@/i18n/config";

import ar from "./ar";
import en from "./en";
import fr from "./fr";

export const medecineContent: Record<Locale, HallContent | null> = { fr, ar, en };
