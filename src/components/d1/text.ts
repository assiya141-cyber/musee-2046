import type { Locale } from "@/i18n/config";
import type { HallId } from "@/i18n/types";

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
  /** Straight to a hall, from the stage. */
  quick: { label: string; halls: Record<HallId, string> };
  metrics: {
    heading: string;
    intro: string;
    /**
     * The four tiles, in this order: pieces, halls, years, memories. The
     * numbers come from the data (d1-sections.tsx), so they stay true.
     * `text` follows the number and explains it; `cta` says where the tile leads.
     * In "pieces", "{a}" is the number of archive pieces and "{f}" of memories of the future.
     */
    items: Record<"pieces" | "halls" | "years" | "memories", { text: string; cta: string }>;
    /** The cards' small pictures: the dots' legend ("{n}"), the ring ("{n}" of "{total}") and its caption. */
    viz: { real: string; futur: string; ring: string; ringCaption: string };
  };
  halls: {
    enter: string;
    /** "{hall}": the hall's name, for screen readers. */
    enterLabel: string;
    /** "{n}": the hall's rank, "{total}": the number of halls. */
    rank: string;
    /** The hall's six pieces, as a list that opens. */
    pieces: string;
    /** Under the strip: "{a}" archive pieces, "{f}" memories of the future. */
    legend: string;
  };
  footer: {
    label: string;
    tagline: string;
    about: { heading: string; text: string };
    sources: {
      heading: string;
      archive: string;
      futur: string;
      all: string;
      credits: readonly string[];
    };
    access: { heading: string; text: string; simple: string };
    privacy: { heading: string; text: string };
    languages: string;
    legal: string;
  };
  /** The header link to the exhibitions section. */
  navExhibitions: string;
  /** Beside the permanent halls: the temporary exhibition and the unusual collection (SUJET #8, #9). */
  exhibits: {
    heading: string;
    intro: string;
    /** What each card's big number counts. */
    expoUnit: string;
    insoliteUnit: string;
    open: string;
    /** "{title}": the exhibition's name, for screen readers. */
    openLabel: string;
  };
  closing: {
    heading: string;
    text: string;
    /** The end of the visit: /avenir (SUJET #13). */
    future: string;
    tour: string;
    accessible: string;
  };
};

const fr = {
  trust: ["Gratuit", "Sans compte", "Utilisable au clavier", "Version accessible"],
  summary: "36 pièces · 6 salles · 2006 → 2046",
  floatingLabel: "Deux pièces du musée",
  quick: {
    label: "Aller directement à une salle",
    halls: { ai: "IA", space: "Espace", medicine: "Médecine", environment: "Environnement", "future-inventions": "Inventions du futur", humanity: "Humanité et société" },
  },
  metrics: {
    heading: "Le musée en chiffres",
    intro: "De 2006 à 2026 : des réussites bien réelles. De 2026 à 2046 : les souvenirs que nous avons rapportés du futur.",
    items: {
      pieces: {
        text: "pièces à découvrir : {a} réussites réelles, avec leurs sources, et {f} souvenirs rapportés de 2046.",
        cta: "Voir les collections",
      },
      halls: {
        text: "salles thématiques, de l’intelligence artificielle à l’humanité et la société. Choisissez celle qui vous attire.",
        cta: "Voir les salles",
      },
      years: {
        text: "ans d’histoire, de 2006 à 2046 : vingt ans d’archives réelles, puis vingt ans vus du futur.",
        cta: "Parcourir la frise du temps",
      },
      memories: {
        text: "souvenirs du futur effacés à votre retour. Ouvrez les pièces orange pour les restaurer.",
        cta: "Voir mes souvenirs restaurés",
      },
    },
    viz: {
      real: "{n} réussites réelles, de 2006 à 2026",
      futur: "{n} souvenirs du futur, de 2026 à 2046",
      ring: "{n} souvenirs restaurés sur {total}",
      ringCaption: "restaurés pendant votre visite",
    },
  },
  halls: {
    enter: "Entrer dans la salle",
    enterLabel: "Entrer dans la {hall}",
    rank: "Salle {n} sur {total}",
    pieces: "Les six pièces de la salle",
    legend: "{a} archives · {f} souvenirs du futur",
  },
  footer: {
    label: "Pied de page",
    tagline: "Le musée des réussites de l’Humanité, de 2006 à 2046.",
    about: {
      heading: "À propos du musée",
      text: "Un musée virtuel imaginé par la Team VOID pendant la Nuit de l’Info 2026, la 20e édition. Une obscure IA nous a montré 2046 ; revenus en 2026, nous exposons ce que nous avons vu avant que le souvenir ne s’efface.",
    },
    sources: {
      heading: "Sources et crédits",
      archive: "réussite réelle, de 2006 à 2026, toujours accompagnée de sa source.",
      futur: "imaginée par l’équipe, de 2027 à 2046. C’est un récit, pas une prédiction.",
      all: "Toutes les sources, pièce par pièce",
      credits: [
        "Carte de la Terre : Natural Earth (domaine public)",
        "3D : three.js et React Three Fiber",
        "Polices : Inter et IBM Plex Sans Arabic (licence SIL OFL)",
      ],
    },
    access: {
      heading: "Accessibilité",
      text: "Le musée vise le niveau AA des règles WCAG : tout fonctionne au clavier, le texte s’agrandit (A+), les animations s’arrêtent si vous le demandez à votre appareil, et chaque scène 3D a un équivalent en texte. Il n’a pas encore été audité par un organisme extérieur.",
      simple: "Version accessible, sans 3D",
    },
    privacy: {
      heading: "Vie privée",
      text: "Sans compte, sans cookie et sans mesure d’audience. Seuls trois réglages restent dans votre navigateur : vos souvenirs restaurés, la taille du texte et l’introduction déjà vue.",
    },
    languages: "Langue",
    legal: "Team VOID · Nuit de l’Info 2026",
  },
  closing: {
    heading: "L’avenir se construit maintenant.",
    text: "Vous avez aperçu 2046. À votre tour : choisissez une réussite, comprenez comment elle est née, et imaginez la suivante.",
    future: "Construire l’avenir",
    tour: "Commencer la visite guidée",
    accessible: "Version accessible",
  },
  navExhibitions: "Expositions",
  exhibits: {
    heading: "Expositions",
    intro: "À côté des salles permanentes : une exposition qui ne dure qu’une nuit, et un cabinet de curiosités. Tout y est vrai.",
    expoUnit: "éditions de la Nuit de l’Info",
    insoliteUnit: "histoires vraies et surprenantes",
    open: "Découvrir",
    openLabel: "Découvrir : {title}",
  },
} satisfies D1Text;

const ar = {
  trust: ["مجاني", "بلا حساب", "يعمل بلوحة المفاتيح", "نسخة ميسّرة"],
  summary: "36 قطعة · 6 قاعات · من 2006 إلى 2046",
  floatingLabel: "قطعتان من المتحف",
  quick: {
    label: "اذهب مباشرة إلى قاعة",
    halls: { ai: "الذكاء الاصطناعي", space: "الفضاء", medicine: "الطب", environment: "البيئة", "future-inventions": "اختراعات المستقبل", humanity: "الإنسانية والمجتمع" },
  },
  metrics: {
    heading: "المتحف بالأرقام",
    intro: "من 2006 إلى 2026: إنجازات حقيقية تمامًا. ومن 2026 إلى 2046: الذكريات التي عدنا بها من المستقبل.",
    items: {
      pieces: {
        text: "قطعة تنتظر اكتشافك: {a} إنجازًا حقيقيًا مع مصادره، و{f} ذكرى عدنا بها من 2046.",
        cta: "شاهد المجموعات",
      },
      halls: {
        text: "قاعات موضوعية، من الذكاء الاصطناعي إلى الإنسانية والمجتمع. اختر القاعة التي تجذبك.",
        cta: "شاهد القاعات",
      },
      years: {
        text: "عامًا من التاريخ، من 2006 إلى 2046: عشرون عامًا من أرشيف حقيقي، ثم عشرون عامًا نراها من المستقبل.",
        cta: "تصفّح الخطّ الزمني",
      },
      memories: {
        text: "ذكرى من المستقبل مُحيت عند عودتك. افتح القطع البرتقالية لتستعيدها.",
        cta: "شاهد ذكرياتي المستعادة",
      },
    },
    viz: {
      real: "{n} إنجازًا حقيقيًا، من 2006 إلى 2026",
      futur: "{n} ذكرى من المستقبل، من 2026 إلى 2046",
      ring: "{n} ذكرى مستعادة من {total}",
      ringCaption: "استعدتَها خلال زيارتك",
    },
  },
  halls: {
    enter: "ادخل القاعة",
    enterLabel: "ادخل {hall}",
    rank: "القاعة {n} من {total}",
    pieces: "قطع القاعة الست",
    legend: "{a} قطع أرشيف · {f} ذكريات من المستقبل",
  },
  footer: {
    label: "تذييل الصفحة",
    tagline: "متحف إنجازات البشرية، من 2006 إلى 2046.",
    about: {
      heading: "عن المتحف",
      text: "متحف افتراضي تخيّله فريق Team VOID خلال «ليلة المعلوماتية» 2026، في دورتها العشرين. أرتنا آلةُ ذكاءٍ اصطناعي غامضة عام 2046؛ وبعد عودتنا إلى 2026 نعرض ما رأيناه قبل أن تتلاشى الذكرى.",
    },
    sources: {
      heading: "المصادر والإسهامات",
      archive: "إنجاز حقيقي، من 2006 إلى 2026، يرافقه مصدره دائمًا.",
      futur: "تخيّله الفريق، من 2027 إلى 2046. إنه حكاية، لا تنبّؤ.",
      all: "كل المصادر، قطعةً قطعة",
      credits: [
        "خريطة الأرض: Natural Earth (ملكية عامة)",
        "الأبعاد الثلاثية: three.js و React Three Fiber",
        "الخطوط: Inter و IBM Plex Sans Arabic (رخصة SIL OFL)",
      ],
    },
    access: {
      heading: "إمكانية الوصول",
      text: "يسعى المتحف إلى مستوى AA من قواعد WCAG: كل شيء يعمل بلوحة المفاتيح، والنص يكبر (A+)، والحركة تتوقف إن طلبتَ ذلك من جهازك، ولكل مشهد ثلاثي الأبعاد نصٌّ مكافئ. لم تدقّقه بعدُ جهةٌ خارجية.",
      simple: "النسخة الميسّرة، بلا أبعاد ثلاثية",
    },
    privacy: {
      heading: "الخصوصية",
      text: "بلا حساب، وبلا ملفات تعريف ارتباط، وبلا قياس للزيارات. لا يبقى في متصفحك إلا ثلاثة إعدادات: ذكرياتك المستعادة، وحجم النص، ومشاهدة المقدمة.",
    },
    languages: "اللغة",
    legal: "Team VOID · ليلة المعلوماتية 2026",
  },
  closing: {
    heading: "المستقبل يُبنى الآن.",
    text: "لقد لمحتَ عام 2046. والآن دورك: اختر إنجازًا، وافهم كيف وُلد، وتخيّل الإنجاز الذي يليه.",
    future: "لنبنِ المستقبل",
    tour: "ابدأ الزيارة الموجّهة",
    accessible: "النسخة الميسّرة",
  },
  navExhibitions: "المعارض",
  exhibits: {
    heading: "المعارض",
    intro: "إلى جانب القاعات الدائمة: معرض لا يدوم سوى ليلة واحدة، وخزانة عجائب. وكلّ ما فيهما حقيقي.",
    expoUnit: "دورة من ليلة المعلوماتية",
    insoliteUnit: "قصص حقيقية ومدهشة",
    open: "اكتشف",
    openLabel: "اكتشف: {title}",
  },
} satisfies D1Text;

const en = {
  trust: ["Free", "No account", "Works with a keyboard", "Accessible version"],
  summary: "36 pieces · 6 halls · 2006 → 2046",
  floatingLabel: "Two pieces from the museum",
  quick: {
    label: "Go straight to a hall",
    halls: { ai: "AI", space: "Space", medicine: "Medicine", environment: "Environment", "future-inventions": "Future inventions", humanity: "Humanity & society" },
  },
  metrics: {
    heading: "The museum in numbers",
    intro: "From 2006 to 2026: very real achievements. From 2026 to 2046: the memories we brought back from the future.",
    items: {
      pieces: {
        text: "pieces to discover: {a} real achievements, with their sources, and {f} memories brought back from 2046.",
        cta: "See the collections",
      },
      halls: {
        text: "themed halls, from artificial intelligence to humanity and society. Choose the one that draws you in.",
        cta: "See the halls",
      },
      years: {
        text: "years of history, from 2006 to 2046: twenty years of real archives, then twenty years seen from the future.",
        cta: "Browse the timeline",
      },
      memories: {
        text: "memories of the future erased on your return. Open the orange pieces to restore them.",
        cta: "See my restored memories",
      },
    },
    viz: {
      real: "{n} real achievements, from 2006 to 2026",
      futur: "{n} memories of the future, from 2026 to 2046",
      ring: "{n} of {total} memories restored",
      ringCaption: "restored during your visit",
    },
  },
  halls: {
    enter: "Enter the hall",
    enterLabel: "Enter the {hall}",
    rank: "Hall {n} of {total}",
    pieces: "The hall’s six pieces",
    legend: "{a} archives · {f} memories of the future",
  },
  footer: {
    label: "Footer",
    tagline: "The museum of humanity’s achievements, from 2006 to 2046.",
    about: {
      heading: "About the museum",
      text: "A virtual museum imagined by Team VOID during the Nuit de l’Info 2026, its 20th edition. An obscure AI showed us 2046; back in 2026, we exhibit what we saw before the memory fades.",
    },
    sources: {
      heading: "Sources and credits",
      archive: "a real achievement, from 2006 to 2026, always shown with its source.",
      futur: "imagined by the team, from 2027 to 2046. It is a story, not a prediction.",
      all: "Every source, piece by piece",
      credits: [
        "Map of the Earth: Natural Earth (public domain)",
        "3D: three.js and React Three Fiber",
        "Fonts: Inter and IBM Plex Sans Arabic (SIL OFL licence)",
      ],
    },
    access: {
      heading: "Accessibility",
      text: "The museum aims for WCAG level AA: everything works with a keyboard, text can be enlarged (A+), animations stop if you ask your device to, and every 3D scene has a text equivalent. It has not yet been audited by an outside body.",
      simple: "Accessible version, without 3D",
    },
    privacy: {
      heading: "Privacy",
      text: "No account, no cookies and no audience measurement. Only three settings stay in your browser: your restored memories, the text size and whether you have seen the intro.",
    },
    languages: "Language",
    legal: "Team VOID · Nuit de l’Info 2026",
  },
  closing: {
    heading: "The future is being built now.",
    text: "You have glimpsed 2046. Your turn: choose an achievement, understand how it was born, and imagine the next one.",
    future: "Building the future",
    tour: "Start the guided tour",
    accessible: "Accessible version",
  },
  navExhibitions: "Exhibitions",
  exhibits: {
    heading: "Exhibitions",
    intro: "Beside the permanent halls: an exhibition that lasts a single night, and a cabinet of curiosities. Everything in them is true.",
    expoUnit: "editions of the Nuit de l’Info",
    insoliteUnit: "true and surprising stories",
    open: "Discover",
    openLabel: "Discover: {title}",
  },
} satisfies D1Text;

const texts: Record<Locale, D1Text> = { fr, ar, en };

export function d1Text(locale: Locale): D1Text {
  return texts[locale];
}
