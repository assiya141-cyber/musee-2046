import type { Locale } from "@/i18n/config";

/**
 * The texts of the header tools' two panels: the memories of the future
 * and the text size. FR is the source; AR and EN are faithful translations.
 */
export type ToolsText = {
  memories: {
    heading: string;
    intro: string;
    /** "{n}" restored out of "{total}". */
    count: string;
    lost: string;
    go: string;
    tour: string;
    done: string;
    close: string;
  };
  textSize: {
    heading: string;
    options: readonly [string, string, string];
    note: string;
    close: string;
  };
};

const fr = {
  memories: {
    heading: "Vos souvenirs du futur",
    intro: "En revenant de 2046, vous avez perdu dix-huit souvenirs. Ouvrez une pièce « Souvenir du futur » dans une salle, ou suivez la visite guidée : le souvenir revient.",
    count: "{n} sur {total}",
    lost: "Souvenir effacé",
    go: "Aller à la salle",
    tour: "La visite guidée les restaure un par un",
    done: "Tous vos souvenirs sont restaurés. À vous de construire 2046.",
    close: "Fermer",
  },
  textSize: {
    heading: "Taille du texte",
    options: ["Normale", "Grande", "Très grande"],
    note: "Tout le texte du musée grandit, sans rien couper. Votre choix est gardé pour la prochaine visite.",
    close: "Fermer",
  },
} satisfies ToolsText;

const ar = {
  memories: {
    heading: "ذكرياتك من المستقبل",
    intro: "عند عودتك من 2046 فقدتَ ثماني عشرة ذكرى. افتح قطعة «ذكرى من المستقبل» في إحدى القاعات، أو اتبع الزيارة بدليل: فتعود الذكرى.",
    count: "{n} من {total}",
    lost: "ذكرى ممحوّة",
    go: "اذهب إلى القاعة",
    tour: "الزيارة بدليل تستعيدها واحدةً تلو الأخرى",
    done: "استعدتَ كل ذكرياتك. والآن دورك لتبني 2046.",
    close: "إغلاق",
  },
  textSize: {
    heading: "حجم النص",
    options: ["عادي", "كبير", "كبير جدًا"],
    note: "يكبر كل نص المتحف دون أن يُقطع شيء. ونحفظ اختيارك للزيارة القادمة.",
    close: "إغلاق",
  },
} satisfies ToolsText;

const en = {
  memories: {
    heading: "Your memories of the future",
    intro: "Coming back from 2046, you lost eighteen memories. Open a “Memory of the future” piece in a hall, or follow the guided tour: the memory comes back.",
    count: "{n} of {total}",
    lost: "Faded memory",
    go: "Go to the hall",
    tour: "The guided tour restores them one by one",
    done: "All your memories are restored. Your turn to build 2046.",
    close: "Close",
  },
  textSize: {
    heading: "Text size",
    options: ["Normal", "Large", "Very large"],
    note: "All the museum's text grows, with nothing cut off. Your choice is kept for your next visit.",
    close: "Close",
  },
} satisfies ToolsText;

const texts: Record<Locale, ToolsText> = { fr, ar, en };

export function toolsText(locale: Locale): ToolsText {
  return texts[locale];
}
