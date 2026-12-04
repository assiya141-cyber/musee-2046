import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";

import type { Locale } from "@/i18n/config";

import { ARABIC, LATIN, shiftText } from "../caesar";
import type { LockId, Solution } from "../locks";

/*
 * Everything the player must NOT be able to read in the page's code lives
 * here, on the server only (`server-only` fails the build if a Client
 * Component imports this file).
 *
 * The answers themselves are not stored: only SHA-256 fingerprints of the
 * normalised answer, salted per lock, compared in constant time.
 */

const SALT: Record<LockId, string> = {
  web: "musee2046:cyber-escape:web:v1",
  crypto: "musee2046:cyber-escape:crypto:v1",
  forensics: "musee2046:cyber-escape:forensics:v1",
};

const FINGERPRINT: Record<LockId, string> = {
  web: "3d08e528a88a0d8294ae933624d3a6e7478300f6b7f7b98fb1cfd47da1dbe8a0",
  crypto: "4650f65ff646d07e19b45cd1cf22c849e181df19561491282cdcabd5f8d385ef",
  forensics: "d3c866ee1a68446cb69c4fd355eaddf984a54372935cfddc0891ba9bde2862be",
};

/** Arabic-Indic (٠–٩) and Persian (۰–۹) digits become 0–9: their low 4 bits are the digit. */
const EASTERN_DIGITS = /[٠-٩۰-۹]/g;

/** Same answer, however it was typed: case, spaces, eastern digits, and the optional AMAN{…} wrapper. */
function normalise(lock: LockId, raw: string): string {
  let value = raw
    .normalize("NFKC")
    .replace(EASTERN_DIGITS, (d) => String(d.charCodeAt(0) & 0xf))
    .toLowerCase()
    .replace(/\s+/g, "");
  if (lock === "web") value = /^aman\{(.*)\}$/.exec(value)?.[1] ?? value;
  return value;
}

export function verifyAnswer(lock: LockId, raw: string): boolean {
  const digest = createHash("sha256").update(`${SALT[lock]}:${normalise(lock, raw)}`).digest();
  return timingSafeEqual(digest, Buffer.from(FINGERPRINT[lock], "hex"));
}

/* ── Lock 2: the intercepted message ──────────────────────────────────── */

/** Shift used to scramble the message (the wheel must turn back by the same amount). */
const SHIFT = { latin: 11, arabic: 9 };

const PLAINTEXT: Record<Locale, string> = {
  fr: "VERROU DEUX : TAPEZ L'ANNEE OU LES IMAGES ONT APPRIS A DIRE D'OU ELLES VIENNENT. LE SCEAU VOUS ATTEND DANS LA SALLE INTELLIGENCE ARTIFICIELLE DU MUSEE. -- L'EFFACEUR",
  en: "LOCK TWO: TYPE THE YEAR IMAGES LEARNED TO SAY WHERE THEY COME FROM. THE SEAL IS WAITING FOR YOU IN THE MUSEUM'S ARTIFICIAL INTELLIGENCE HALL. -- THE ERASER",
  ar: "القفل الثاني: اكتبوا السنة التي تعلمت فيها الصور أن تقول من أين أتت. الختم ينتظركم في قاعة الذكاء الاصطناعي بالمتحف. -- الماحي",
};

/** What the player sees on the vault's label: César, then Base64. */
export function interceptedMessage(locale: Locale): { message: string; alphabet: string } {
  const arabic = locale === "ar";
  const alphabet = arabic ? ARABIC : LATIN;
  const scrambled = shiftText(PLAINTEXT[locale], alphabet, arabic ? SHIFT.arabic : SHIFT.latin);
  return { message: Buffer.from(scrambled, "utf8").toString("base64"), alphabet };
}

/* ── Solutions (asked for after the three hints) ─────────────────────── */

const SOLUTIONS: Record<LockId, Record<Locale, Solution>> = {
  web: {
    fr: {
      answer: "AMAN{hidden_is_not_protected}",
      steps: [
        "Le code de l’accueil contient un commentaire : la réserve est « cachée aux robots ».",
        "/robots.txt mène à /reserve-2046/. La note de l’Effaceur dit que la clé est sur le site de recette, dont seul le certificat est public.",
        "certificats.local/?q=musee2046.local révèle recette.musee2046.local. Sa page d’accueil mène à cle-secours.txt.",
      ],
    },
    en: {
      answer: "AMAN{hidden_is_not_protected}",
      steps: [
        "The homepage's code holds a comment: the storeroom is “hidden from robots”.",
        "/robots.txt leads to /reserve-2046/. The Eraser's note says the key is on the test site, whose certificate alone is public.",
        "certificats.local/?q=musee2046.local reveals recette.musee2046.local. Its homepage leads to cle-secours.txt.",
      ],
    },
    ar: {
      answer: "AMAN{hidden_is_not_protected}",
      steps: [
        "في شيفرة الصفحة الرئيسية تعليق: المخزن «مخفي عن الروبوتات».",
        "يقود robots.txt إلى /reserve-2046/. وتقول ملاحظة الماحي إن المفتاح في موقع الاختبار، الذي لا يُعرف عنه إلا شهادته العامة.",
        "يكشف certificats.local/?q=musee2046.local عن recette.musee2046.local، وصفحته الرئيسية تقود إلى cle-secours.txt.",
      ],
    },
  },
  crypto: {
    fr: {
      answer: "2034",
      steps: [
        "Le message se termine par « = » : c'est du Base64. Le décodeur le transforme en lettres mélangées.",
        "Tournez la roue de 11 crans : le texte devient lisible.",
        "Il demande l'année du Sceau de vérité. Son cartel, dans la salle Intelligence artificielle, indique 2034.",
      ],
    },
    en: {
      answer: "2034",
      steps: [
        "The message ends with “=”: it is Base64. The decoder turns it into scrambled letters.",
        "Turn the wheel by 11 notches: the text becomes readable.",
        "It asks for the year of the Seal of Truth. Its label, in the Artificial Intelligence hall, says 2034.",
      ],
    },
    ar: {
      answer: "2034",
      steps: [
        "تنتهي الرسالة بالرمز «=»: إنها بترميز Base64. يحوّلها المفكّك إلى حروف مبعثرة.",
        "أديروا العجلة 9 درجات فيصبح النص مقروءًا.",
        "يطلب النص سنة «ختم الحقيقة». وبطاقته في قاعة الذكاء الاصطناعي تذكر سنة 2034.",
      ],
    },
  },
  forensics: {
    fr: {
      answer: "203.0.113.77",
      steps: [
        "Filtrez le journal avec « coffre » : il ne reste que les accès au coffre.",
        "203.0.113.77 échoue neuf fois de suite (401), puis réussit à 03:14:07.",
        "Deux secondes plus tard, la même adresse télécharge export.zip, puis efface des souvenirs (DELETE).",
      ],
    },
    en: {
      answer: "203.0.113.77",
      steps: [
        "Filter the log with “coffre” (vault): only the vault requests remain.",
        "203.0.113.77 fails nine times in a row (401), then succeeds at 03:14:07.",
        "Two seconds later, the same address downloads export.zip, then erases memories (DELETE).",
      ],
    },
    ar: {
      answer: "203.0.113.77",
      steps: [
        "رشّحوا السجل بكلمة «coffre» (الخزنة): لا يبقى إلا ما يخص الخزنة.",
        "يفشل العنوان 203.0.113.77 تسع مرات متتالية (401)، ثم ينجح في الساعة 03:14:07.",
        "بعد ثانيتين ينزّل العنوان نفسه الملف export.zip، ثم يمحو ذكريات (DELETE).",
      ],
    },
  },
};

export function solutionFor(lock: LockId, locale: Locale): Solution {
  return SOLUTIONS[lock][locale];
}

/* ── The vault ───────────────────────────────────────────────────────── */

const FLAG = "AMAN{memories_of_2046_restored}";

const MESSAGE: Record<Locale, string> = {
  fr: "Vous avez fait ce que l'Effaceur n'avait pas prévu : regarder de près, comprendre, puis refermer chaque porte derrière vous. Les souvenirs de 2046 sont de retour au musée. Gardez-les… et protégez-les.",
  en: "You did what the Eraser never expected: look closely, understand, then close every door behind you. The memories of 2046 are back in the museum. Keep them… and protect them.",
  ar: "فعلتم ما لم يتوقعه الماحي: نظرتم عن قرب، وفهمتم، ثم أغلقتم كل باب خلفكم. عادت ذكريات 2046 إلى المتحف. احفظوها… واحموها.",
};

export function vaultReward(locale: Locale): { flag: string; message: string } {
  return { flag: FLAG, message: MESSAGE[locale] };
}
