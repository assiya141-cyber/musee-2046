import type { Localized } from "./pieces";

/**
 * Who is behind each piece (SUJET.md B4 and B5: « savants un peu fous,
 * inventeurs du concours Lépine, collectifs passionnés, équipes engagées
 * ou tout simplement hasards heureux »). Shown when the visitor stops in
 * front of a piece in a hall, in the piece's card, and in /simple.
 *
 * Real pieces (2006–2026) show the real people, with their photograph:
 * free-licensed pictures from Wikimedia Commons, credited as their licence
 * asks (author, licence, link). Memories of the future have no photograph:
 * their people are imagined, and nobody's face is invented for them.
 *
 * First the medicine hall; the other halls follow the same shape.
 */

/** The kinds of people the subject names. */
export type MakerKind = "savant" | "inventor" | "collective" | "team" | "luck";

export type Portrait = {
  /** In public/images/people/ (480 × 480, cropped from the Commons file). */
  src: string;
  author: string;
  license: "CC BY 4.0" | "CC BY-SA 4.0";
  /** The file's page on Wikimedia Commons. */
  page: string;
};

export type Maker = { name: Localized; role: Localized; portrait: Portrait };

export type Makers = {
  kind: MakerKind;
  /** One sentence: how they came to it (the human side, not the science again). */
  how: Localized;
  /** Real pieces only: the people, with their photograph. */
  people?: Maker[];
};

export const LICENSE_URL: Record<Portrait["license"], string> = {
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const makersOf: Readonly<Record<string, Makers>> = {
  /* ── Médecine et technologie ───────────────────────────────────────── */
  "cellules-ips": {
    kind: "savant",
    // TODO verify: why he left surgery for research (his own accounts).
    how: {
      fr: "Ancien chirurgien, Shinya Yamanaka s’est tourné vers la recherche pour soigner les maladies que le bistouri ne guérit pas ; son collègue Kazutoshi Takahashi a mené les expériences avec lui.",
      ar: "كان شينيا ياماناكا جرّاحًا، ثم اتجه إلى البحث ليعالج أمراضًا لا يشفيها المِشرط؛ وأجرى معه زميله كازوتوشي تاكاهاشي التجارب.",
      en: "A former surgeon, Shinya Yamanaka turned to research to treat diseases a scalpel cannot cure; his colleague Kazutoshi Takahashi ran the experiments with him.",
    },
    people: [
      {
        name: { fr: "Shinya Yamanaka", ar: "شينيا ياماناكا", en: "Shinya Yamanaka" },
        role: { fr: "Biologiste, université de Kyoto", ar: "عالم أحياء، جامعة كيوتو", en: "Biologist, Kyoto University" },
        portrait: { src: "/images/people/yamanaka.webp", author: "日本学士院 (The Japan Academy)", license: "CC BY 4.0", page: commons("Shinya_Yamanaka_20141226.jpg") },
      },
    ],
  },
  crispr: {
    kind: "savant",
    how: {
      fr: "Elles se sont rencontrées en 2011 lors d’un congrès à Porto Rico, puis ont travaillé ensemble à distance, entre l’Europe et la Californie.",
      ar: "التقتا عام 2011 في مؤتمر في بورتوريكو، ثم عملتا معًا عن بُعد، بين أوروبا وكاليفورنيا.",
      en: "They met in 2011 at a conference in Puerto Rico, then worked together remotely, between Europe and California.",
    },
    people: [
      {
        name: { fr: "Emmanuelle Charpentier", ar: "إيمانويل شاربنتييه", en: "Emmanuelle Charpentier" },
        role: { fr: "Microbiologiste française", ar: "عالمة أحياء دقيقة فرنسية", en: "French microbiologist" },
        portrait: { src: "/images/people/charpentier.webp", author: "Bianca Fioretti, Hallbauer & Fioretti", license: "CC BY-SA 4.0", page: commons("Emmanuelle_Charpentier.jpg") },
      },
      {
        name: { fr: "Jennifer Doudna", ar: "جينيفر دودنا", en: "Jennifer Doudna" },
        role: { fr: "Biochimiste américaine", ar: "عالمة كيمياء حيوية أمريكية", en: "American biochemist" },
        portrait: { src: "/images/people/doudna.webp", author: "Christopher Michel", license: "CC BY-SA 4.0", page: commons("Jennifer_Doudna_by_Christopher_Michel_in_2023_01.jpg") },
      },
    ],
  },
  "vaccins-arnm": {
    kind: "luck",
    how: {
      fr: "Ils se sont croisés à la fin des années 1990 devant la photocopieuse de l’université de Pennsylvanie : une conversation de hasard est devenue plus de vingt ans de travail commun.",
      ar: "التقيا صدفةً في أواخر التسعينيات أمام آلة النسخ في جامعة بنسلفانيا: حديث عابر صار أكثر من عشرين سنة من العمل المشترك.",
      en: "They bumped into each other in the late 1990s at the University of Pennsylvania’s photocopier: a chance chat became more than twenty years of work together.",
    },
    people: [
      {
        name: { fr: "Katalin Karikó", ar: "كاتالين كاريكو", en: "Katalin Karikó" },
        role: { fr: "Biochimiste d’origine hongroise", ar: "عالمة كيمياء حيوية من أصل مجري", en: "Hungarian-born biochemist" },
        portrait: { src: "/images/people/kariko.webp", author: "Christopher Michel", license: "CC BY-SA 4.0", page: commons("Katalin_Karikó_by_Christopher_Michel_in_2024_02.jpg") },
      },
      {
        name: { fr: "Drew Weissman", ar: "درو وايزمان", en: "Drew Weissman" },
        role: { fr: "Immunologiste américain", ar: "عالم مناعة أمريكي", en: "American immunologist" },
        portrait: { src: "/images/people/weissman.webp", author: "John Sears", license: "CC BY-SA 4.0", page: commons("Drew_Weissman,_2023_Nobel_Laureate_in_Medicine_(cropped).jpg") },
      },
    ],
  },
  "vaccin-grippe-universel": {
    kind: "team",
    how: {
      fr: "Une équipe de Dakar et des laboratoires de quatre continents, qui ont choisi de partager leur découverte plutôt que de la vendre.",
      ar: "فريق في داكار ومختبرات من أربع قارات، اختاروا مشاركة اكتشافهم بدل بيعه.",
      en: "A team in Dakar and laboratories on four continents, who chose to share their discovery rather than sell it.",
    },
  },
  "antibiotiques-ia": {
    kind: "collective",
    how: {
      fr: "Des milliers de lycéens de quatre-vingts pays, une pelle à la main, et une poignée de chercheurs d’un laboratoire ouvert.",
      ar: "آلاف من تلاميذ الثانويات في ثمانين بلدًا، كلٌّ بمجرفته، وبضعة باحثين في مختبر مفتوح.",
      en: "Thousands of high-school students in eighty countries, trowel in hand, and a handful of researchers in an open laboratory.",
    },
  },
  "organes-imprimes": {
    kind: "team",
    how: {
      fr: "Une équipe de São Paulo où médecins, ingénieurs et anciens malades en attente de greffe travaillent côte à côte.",
      ar: "فريق في ساو باولو يعمل فيه جنبًا إلى جنب أطباء ومهندسون ومرضى سابقون انتظروا زراعة عضو.",
      en: "A team in São Paulo where doctors, engineers and former patients who once waited for a transplant work side by side.",
    },
  },
};
