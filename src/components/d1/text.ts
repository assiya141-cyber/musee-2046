import type { Locale } from "@/i18n/config";

/**
 * The DESIGN1 homepage's own sentences (the rest comes from the common
 * dictionaries). FR is the source; AR and EN are faithful translations.
 */
type D1Text = {
  /** Under the main button: what reassures before entering. */
  trust: readonly string[];
  /** The summary capsule of the stage. */
  summary: string;
  /** Label of the two memory cards floating near the Earth. */
  floatingLabel: string;
  metrics: {
    heading: string;
    intro: string;
    items: readonly { value: string; label: string; future?: boolean }[];
  };
  halls: {
    enter: string;
    /** "{hall}": the hall's name, for screen readers. */
    enterLabel: string;
  };
  closing: {
    heading: string;
    text: string;
    tour: string;
    accessible: string;
  };
};

const fr = {
  trust: ["Gratuit", "Sans compte", "Utilisable au clavier", "Version accessible"],
  summary: "30 pièces · 5 salles · 2006 → 2046",
  floatingLabel: "Deux pièces du musée",
  metrics: {
    heading: "Le musée en chiffres",
    intro: "Vingt ans de réussites bien réelles, vingt ans de souvenirs rapportés du futur.",
    items: [
      { value: "30", label: "pièces exposées, réelles et imaginées" },
      { value: "5", label: "salles thématiques" },
      { value: "40", label: "ans d’inventions, de 2006 à 2046" },
      { value: "15", label: "souvenirs du futur à restaurer", future: true },
    ],
  },
  halls: {
    enter: "Entrer dans la salle",
    enterLabel: "Entrer dans la {hall}",
  },
  closing: {
    heading: "L’avenir se construit maintenant.",
    text: "Vous avez aperçu 2046. À votre tour : choisissez une réussite, comprenez comment elle est née, et imaginez la suivante.",
    tour: "Commencer la visite guidée",
    accessible: "Version accessible",
  },
} satisfies D1Text;

const ar = {
  trust: ["مجاني", "بلا حساب", "يعمل بلوحة المفاتيح", "نسخة ميسّرة"],
  summary: "30 قطعة · 5 قاعات · من 2006 إلى 2046",
  floatingLabel: "قطعتان من المتحف",
  metrics: {
    heading: "المتحف بالأرقام",
    intro: "عشرون عامًا من إنجازات حقيقية، وعشرون عامًا من ذكريات عدنا بها من المستقبل.",
    items: [
      { value: "30", label: "قطعة معروضة، حقيقية ومتخيَّلة" },
      { value: "5", label: "قاعات موضوعية" },
      { value: "40", label: "عامًا من الاختراعات، من 2006 إلى 2046" },
      { value: "15", label: "ذكرى من المستقبل تنتظر الاستعادة", future: true },
    ],
  },
  halls: {
    enter: "ادخل القاعة",
    enterLabel: "ادخل {hall}",
  },
  closing: {
    heading: "المستقبل يُبنى الآن.",
    text: "لقد لمحتَ عام 2046. والآن دورك: اختر إنجازًا، وافهم كيف وُلد، وتخيّل الإنجاز الذي يليه.",
    tour: "ابدأ الزيارة الموجّهة",
    accessible: "النسخة الميسّرة",
  },
} satisfies D1Text;

const en = {
  trust: ["Free", "No account", "Works with a keyboard", "Accessible version"],
  summary: "30 pieces · 5 halls · 2006 → 2046",
  floatingLabel: "Two pieces from the museum",
  metrics: {
    heading: "The museum in numbers",
    intro: "Twenty years of very real achievements, twenty years of memories brought back from the future.",
    items: [
      { value: "30", label: "pieces on show, real and imagined" },
      { value: "5", label: "themed halls" },
      { value: "40", label: "years of inventions, from 2006 to 2046" },
      { value: "15", label: "memories of the future to restore", future: true },
    ],
  },
  halls: {
    enter: "Enter the hall",
    enterLabel: "Enter the {hall}",
  },
  closing: {
    heading: "The future is being built now.",
    text: "You have glimpsed 2046. Your turn: choose an achievement, understand how it was born, and imagine the next one.",
    tour: "Start the guided tour",
    accessible: "Accessible version",
  },
} satisfies D1Text;

const texts: Record<Locale, D1Text> = { fr, ar, en };

export function d1Text(locale: Locale): D1Text {
  return texts[locale];
}
