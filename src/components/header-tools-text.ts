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
    /** Once every memory is restored: the link to /avenir. */
    avenir: string;
    /** A faded memory's clue: "{year}", the year to walk to in its hall. */
    hint: string;
    /** A restored memory's link: "{title}" (for screen readers: it opens the piece's card). */
    seeCard: string;
    /** Start again: the button, its confirmation, and what is announced after. */
    reset: string;
    resetConfirm: string;
    resetDone: string;
    /** Announced once every memory is restored. */
    allBack: string;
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
    avenir: "Construire l’avenir",
    hint: "Indice : dans cette salle, vers {year}",
    seeCard: "Revoir la fiche : {title}",
    reset: "Recommencer",
    resetConfirm: "Effacer vos souvenirs restaurés et recommencer à zéro ?",
    resetDone: "Compteur remis à zéro : aucun souvenir restauré.",
    allBack: "Félicitations ! Tous vos souvenirs du futur sont restaurés.",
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
    avenir: "ابنِ المستقبل",
    hint: "تلميح: في هذه القاعة، قرب عام {year}",
    seeCard: "أعد مشاهدة البطاقة: {title}",
    reset: "ابدأ من جديد",
    resetConfirm: "هل تريد محو ذكرياتك المستعادة والبدء من الصفر؟",
    resetDone: "أُعيد العدّاد إلى الصفر: لا توجد أي ذكرى مستعادة.",
    allBack: "تهانينا! استعدتَ كل ذكرياتك من المستقبل.",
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
    avenir: "Build the future",
    hint: "Clue: in this hall, around {year}",
    seeCard: "See the card again: {title}",
    reset: "Start again",
    resetConfirm: "Erase your restored memories and start again from zero?",
    resetDone: "Counter reset: no memories restored.",
    allBack: "Congratulations! All your memories of the future are restored.",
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
