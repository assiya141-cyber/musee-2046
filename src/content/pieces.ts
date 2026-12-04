import type { Locale } from "@/i18n/config";
import type { HallId } from "@/i18n/types";

/**
 * The museum's thirty-six pieces (reference/PROMPT-redesign.md, phase 2), six
 * per hall: three "archive" pieces (real achievements, 2006–2026, each with
 * a public source) and three "futur" pieces (imagined, 2027–2046: memories
 * of the future, always shown as such).
 *
 * Archive pieces are real: names, dates and places come from their source.
 * Anything not yet double-checked carries a `// TODO verify` comment.
 */

export type PieceHall = "ai" | "space" | "medicine" | "environment" | "future" | "humanity";

/** One text in the three languages of the site. */
export type Localized = Record<Locale, string>;

export type Piece = {
  id: string;
  hall: PieceHall;
  /** 2006–2046. */
  year: number;
  /** archive ≤ 2026, futur > 2026. */
  kind: "archive" | "futur";
  title: Localized;
  place: Localized;
  /** 3–5 sentences: who, how (luck included), why it matters. */
  text: Localized;
  /** One sentence: why it matters. */
  why: Localized;
  /** Archive pieces only: what it became in 2046 (the Time Lens). */
  future2046?: Localized;
  image?: string;
  /** Required for archive pieces. */
  source?: { label: string; url: string };
};

export type Era = "aube" | "jour" | "crepuscule" | "aurore";

export const FIRST_YEAR = 2006;
export const LAST_YEAR = 2046;
/** The present of the story: the visitor is back in 2026. */
export const PRESENT_YEAR = 2026;

/** The hall of the site's dictionaries (and of #hall-<id> anchors) that each piece hall is shown in. */
export const hallIdOf: Record<PieceHall, HallId> = {
  ai: "ai",
  space: "space",
  medicine: "medicine",
  environment: "environment",
  future: "future-inventions",
  humanity: "humanity",
};

export const pieces: readonly Piece[] = [
  /* ── Intelligence artificielle ─────────────────────────────────────── */
  {
    id: "imagenet",
    hall: "ai",
    year: 2009,
    kind: "archive",
    title: { fr: "ImageNet", ar: "إيمج نت (ImageNet)", en: "ImageNet" },
    place: { fr: "Princeton, États-Unis", ar: "برينستون، الولايات المتحدة", en: "Princeton, United States" },
    text: {
      // TODO verify: the number of contributors (tens of thousands) and the start date (2007).
      fr: "Fei-Fei Li, jeune chercheuse, pense que les machines apprendront à voir si on leur montre assez d'exemples. Avec son équipe, elle rassemble des millions de photos et les fait décrire, une par une, par des dizaines de milliers de personnes dans le monde entier, en ligne. Beaucoup de collègues jugent le projet trop grand et inutile. En 2009, ImageNet est présentée au public : elle devient la base sur laquelle toute la vision par ordinateur va s'entraîner.",
      ar: "كانت في-في لي، الباحثة الشابة، تؤمن بأن الآلات ستتعلم الرؤية إذا عُرضت عليها أمثلة كافية. جمعت مع فريقها ملايين الصور، وطلبت من عشرات الآلاف من الأشخاص حول العالم أن يصفوها عبر الإنترنت، صورةً صورة. رأى كثير من الزملاء أن المشروع ضخم أكثر من اللازم وبلا فائدة. في عام 2009 قُدّمت ImageNet للجمهور، فصارت الأساس الذي تدرّب عليه مجال الرؤية الحاسوبية كله.",
      en: "Fei-Fei Li, a young researcher, believes machines will learn to see if they are shown enough examples. With her team, she gathers millions of photos and has them described, one by one, by tens of thousands of people around the world, online. Many colleagues think the project is too big and pointless. In 2009, ImageNet is presented to the public: it becomes the ground on which all of computer vision will train.",
    },
    why: {
      fr: "Sans ces images décrites à la main, l'IA moderne n'aurait pas appris à reconnaître le monde.",
      ar: "لولا هذه الصور الموصوفة يدويًا، لما تعلّم الذكاء الاصطناعي الحديث التعرّف على العالم.",
      en: "Without these hand-described images, modern AI would not have learned to recognise the world.",
    },
    future2046: {
      fr: "En 2046, une bibliothèque mondiale d'images, décrite dans 300 langues, apprend aux IA à voir sans préjugés.",
      ar: "في عام 2046، مكتبة عالمية للصور موصوفة بثلاثمئة لغة تعلّم الذكاء الاصطناعي الرؤية دون أحكام مسبقة.",
      en: "In 2046, a world library of images, described in 300 languages, teaches AI to see without prejudice.",
    },
    source: { label: "ImageNet (Stanford, Princeton)", url: "https://www.image-net.org/" },
  },
  {
    id: "alexnet",
    hall: "ai",
    year: 2012,
    kind: "archive",
    title: { fr: "AlexNet", ar: "أليكس نت (AlexNet)", en: "AlexNet" },
    place: { fr: "Toronto, Canada", ar: "تورونتو، كندا", en: "Toronto, Canada" },
    text: {
      // TODO verify: the network was trained on two gaming graphics cards at Krizhevsky's home.
      fr: "Alex Krizhevsky, étudiant à l'université de Toronto, travaille avec Ilya Sutskever et leur professeur Geoffrey Hinton. Ils entraînent un réseau de neurones sur deux cartes graphiques de jeu vidéo, installées chez Alex. En 2012, au concours ImageNet, leur programme se trompe bien moins que tous les autres (15 % d'erreurs contre 26 % pour le suivant). Ce jour-là, l'apprentissage profond passe d'idée marginale à révolution.",
      ar: "كان أليكس كريجيفسكي طالبًا في جامعة تورونتو، يعمل مع إيليا سوتسكيفر وأستاذهما جيفري هينتون. درّبوا شبكة عصبية على بطاقتين رسوميتين مخصّصتين لألعاب الفيديو، في بيت أليكس. وفي مسابقة ImageNet عام 2012، أخطأ برنامجهم أقل بكثير من كل البرامج الأخرى (15% من الأخطاء مقابل 26% للبرنامج التالي). في ذلك اليوم تحوّل التعلم العميق من فكرة هامشية إلى ثورة.",
      en: "Alex Krizhevsky, a student at the University of Toronto, works with Ilya Sutskever and their professor Geoffrey Hinton. They train a neural network on two video-game graphics cards, set up at Alex's home. At the 2012 ImageNet contest, their program makes far fewer errors than every other entry (15% against 26% for the next one). That day, deep learning goes from a fringe idea to a revolution.",
    },
    why: {
      fr: "Trois personnes et deux cartes graphiques ont lancé l'ère de l'apprentissage profond.",
      ar: "ثلاثة أشخاص وبطاقتان رسوميتان أطلقوا عصر التعلم العميق.",
      en: "Three people and two graphics cards launched the age of deep learning.",
    },
    future2046: {
      fr: "En 2046, les réseaux qui en descendent tiennent dans une montre et fonctionnent à l'énergie solaire.",
      ar: "في عام 2046، الشبكات المنحدرة منها تتسع في ساعة يد وتعمل بالطاقة الشمسية.",
      en: "In 2046, the networks descended from it fit in a watch and run on solar power.",
    },
    source: { label: "Krizhevsky, Sutskever & Hinton, NeurIPS 2012", url: "https://en.wikipedia.org/wiki/AlexNet" },
  },
  {
    id: "alphafold",
    hall: "ai",
    year: 2020,
    kind: "archive",
    title: { fr: "AlphaFold 2", ar: "ألفافولد 2 (AlphaFold 2)", en: "AlphaFold 2" },
    place: { fr: "Londres, Royaume-Uni", ar: "لندن، المملكة المتحدة", en: "London, United Kingdom" },
    text: {
      fr: "Depuis cinquante ans, les biologistes cherchent à prédire la forme d'une protéine à partir de sa recette chimique. En 2020, l'équipe de Demis Hassabis et John Jumper présente AlphaFold 2 au concours CASP : ses prédictions sont presque aussi précises que les expériences de laboratoire. Les structures de plus de 200 millions de protéines sont ensuite offertes gratuitement aux chercheurs du monde entier. Le prix Nobel de chimie 2024 récompense ce travail.",
      ar: "منذ خمسين عامًا يحاول علماء الأحياء التنبؤ بشكل البروتين انطلاقًا من تركيبته الكيميائية. في عام 2020 قدّم فريق ديميس هسابيس وجون جمبر برنامج AlphaFold 2 في مسابقة CASP، فجاءت تنبؤاته دقيقة تقريبًا كتجارب المختبر. ثم أُتيحت مجانًا لباحثي العالم بنى أكثر من 200 مليون بروتين. وقد كُرّم هذا العمل بجائزة نوبل في الكيمياء لعام 2024.",
      en: "For fifty years, biologists had tried to predict the shape of a protein from its chemical recipe. In 2020, the team of Demis Hassabis and John Jumper presents AlphaFold 2 at the CASP contest: its predictions are almost as precise as laboratory experiments. The structures of more than 200 million proteins are then given freely to researchers worldwide. The 2024 Nobel Prize in Chemistry honours this work.",
    },
    why: {
      fr: "Un problème vieux de cinquante ans résolu, et le résultat partagé avec tous.",
      ar: "مسألة عمرها خمسون عامًا حُلّت، وتمت مشاركة النتيجة مع الجميع.",
      en: "A fifty-year-old problem solved, and the result shared with everyone.",
    },
    future2046: {
      fr: "En 2046, on dessine sur ordinateur des protéines nouvelles qui dévorent les polluants et soignent des maladies rares.",
      ar: "في عام 2046، تُصمَّم على الحاسوب بروتينات جديدة تلتهم الملوِّثات وتعالج أمراضًا نادرة.",
      en: "In 2046, new proteins designed on computers eat pollutants and treat rare diseases.",
    },
    source: { label: "Prix Nobel de chimie 2024 (nobelprize.org)", url: "https://www.nobelprize.org/prizes/chemistry/2024/press-release/" },
  },
  {
    id: "ia-sobres",
    hall: "ai",
    year: 2029,
    kind: "futur",
    title: { fr: "Les IA sobres", ar: "الذكاء الاصطناعي المقتصد", en: "Frugal AI" },
    place: { fr: "Nairobi, Kenya, et Montréal, Canada", ar: "نيروبي، كينيا، ومونتريال، كندا", en: "Nairobi, Kenya, and Montreal, Canada" },
    text: {
      fr: "En 2028, les centres de données consomment tant d'électricité que plusieurs pays doivent les rationner. Un collectif d'étudiantes de Nairobi et de Montréal relève le défi : faire tenir une IA utile dans un téléphone, sans réseau, alimentée par un petit panneau solaire. Leur modèle, publié librement, apprend en local et oublie ce qui ne sert pas. En un an, il équipe les écoles et les dispensaires des régions sans électricité stable.",
      ar: "في عام 2028 صارت مراكز البيانات تستهلك من الكهرباء ما اضطر عدة دول إلى تقنينها. فرفعت مجموعة من الطالبات في نيروبي ومونتريال التحدي: أن يتّسع ذكاء اصطناعي مفيد في هاتف، دون شبكة، يعمل بلوح شمسي صغير. نموذجهن المنشور بحرية يتعلّم محليًا وينسى ما لا يفيد. وفي عام واحد صار يجهّز المدارس والمستوصفات في المناطق التي لا تصلها كهرباء مستقرة.",
      en: "In 2028, data centres use so much electricity that several countries must ration it. A collective of students in Nairobi and Montreal takes up the challenge: fit a useful AI into a phone, offline, powered by a small solar panel. Their model, released openly, learns locally and forgets what it does not need. Within a year, it equips schools and clinics in regions without stable power.",
    },
    why: {
      fr: "La crise de l'énergie a rendu l'IA plus légère, plus juste et accessible à tous.",
      ar: "جعلت أزمة الطاقة الذكاء الاصطناعي أخفّ وأعدل ومتاحًا للجميع.",
      en: "The energy crisis made AI lighter, fairer and open to everyone.",
    },
  },
  {
    id: "sceau-verite",
    hall: "ai",
    year: 2034,
    kind: "futur",
    title: { fr: "Le Sceau de vérité", ar: "ختم الحقيقة", en: "The Seal of Truth" },
    place: { fr: "Tallinn, Estonie", ar: "تالين، إستونيا", en: "Tallinn, Estonia" },
    text: {
      fr: "En 2033, des milliers de fausses vidéos troublent des élections sur trois continents. Des bibliothécaires, des journalistes et des étudiants en informatique créent ensemble un sceau numérique ouvert : chaque photo ou vidéo garde la trace de qui l'a prise, quand et où. Le sceau ne dit pas quoi penser ; il montre d'où vient l'image. Les navigateurs l'adoptent, et la confiance revient peu à peu.",
      ar: "في عام 2033 أربكت آلاف الفيديوهات المزيّفة انتخابات في ثلاث قارات. فابتكر أمناء مكتبات وصحفيون وطلاب معلوماتية معًا ختمًا رقميًا مفتوحًا: كل صورة أو فيديو يحتفظ بأثر من التقطه ومتى وأين. الختم لا يقول لك ماذا تفكر، بل يُظهر من أين أتت الصورة. تبنّته المتصفحات، فعادت الثقة شيئًا فشيئًا.",
      en: "In 2033, thousands of fake videos disrupt elections on three continents. Librarians, journalists and computer-science students together create an open digital seal: every photo or video keeps a record of who took it, when and where. The seal does not say what to think; it shows where the image comes from. Browsers adopt it, and trust slowly returns.",
    },
    why: {
      fr: "Face au mensonge automatisé, la réponse a été collective et transparente.",
      ar: "في مواجهة الكذب الآلي، جاء الرد جماعيًا وشفافًا.",
      en: "Against automated lies, the answer was collective and transparent.",
    },
  },
  {
    id: "interface-neuronale",
    hall: "ai",
    year: 2041,
    kind: "futur",
    title: { fr: "L'interface neuronale douce", ar: "الواجهة العصبية اللطيفة", en: "The Gentle Neural Interface" },
    place: { fr: "Lyon, France", ar: "ليون، فرنسا", en: "Lyon, France" },
    text: {
      fr: "Un simple bandeau de tissu, sans opération, lit les signaux du cerveau qui préparent la parole. Il a été mis au point par une équipe de soignants et d'ingénieurs, avec des patients qui l'ont testé et amélioré à chaque étape. Une personne paralysée peut à nouveau parler avec sa propre voix, reconstituée à partir de vieux enregistrements. Le téléphone de 2007 se tenait dans la main ; celui de 2046 écoute l'intention.",
      ar: "عصابة بسيطة من القماش، دون أي جراحة، تقرأ إشارات الدماغ التي تُحضّر للكلام. طوّرها فريق من مقدّمي الرعاية والمهندسين، مع مرضى جرّبوها وحسّنوها في كل مرحلة. صار بإمكان شخص مشلول أن يتكلم من جديد بصوته الخاص، المُعاد بناؤه من تسجيلات قديمة. هاتف 2007 كان يُمسك باليد، أما هاتف 2046 فيُصغي إلى النية.",
      en: "A simple fabric headband, with no surgery, reads the brain signals that prepare speech. It was developed by a team of carers and engineers, with patients who tested and improved it at every step. A paralysed person can speak again in their own voice, rebuilt from old recordings. The 2007 phone was held in the hand; the 2046 one listens to intention.",
    },
    why: {
      fr: "La technologie la plus avancée sert d'abord à rendre la parole à ceux qui l'avaient perdue.",
      ar: "أكثر التقنيات تقدمًا تخدم أولًا إعادة الكلام لمن فقدوه.",
      en: "The most advanced technology serves first to give speech back to those who had lost it.",
    },
  },

  /* ── Espace et découvertes ─────────────────────────────────────────── */
  {
    id: "philae",
    hall: "space",
    year: 2014,
    kind: "archive",
    title: { fr: "Philae se pose sur une comète", ar: "فيلة يهبط على مذنّب", en: "Philae lands on a comet" },
    place: { fr: "Comète 67P, mission de l'Agence spatiale européenne", ar: "المذنّب 67P، مهمة وكالة الفضاء الأوروبية", en: "Comet 67P, a European Space Agency mission" },
    text: {
      fr: "Après dix ans de voyage à bord de la sonde européenne Rosetta, le petit atterrisseur Philae se pose le 12 novembre 2014 sur la comète 67P. Ses harpons ne se déclenchent pas : il rebondit deux fois et s'arrête dans l'ombre d'une falaise. Les équipes au sol ont environ soixante heures de batterie pour tout tenter, et elles réussissent à recevoir ses mesures. C'est le premier atterrissage de l'histoire sur une comète.",
      ar: "بعد عشر سنوات من السفر على متن المسبار الأوروبي روزيتا، هبط المسبار الصغير فيلة في 12 نوفمبر 2014 على المذنّب 67P. لم تنطلق حرابه، فارتدّ مرتين وتوقف في ظل جرف صخري. كان أمام الفرق على الأرض نحو ستين ساعة من البطارية لتجرّب كل شيء، ونجحت في استقبال قياساته. إنه أول هبوط في التاريخ على مذنّب.",
      en: "After ten years of travel aboard the European probe Rosetta, the small lander Philae touches down on comet 67P on 12 November 2014. Its harpoons fail to fire: it bounces twice and stops in the shadow of a cliff. The ground teams have about sixty hours of battery to try everything, and they manage to receive its measurements. It is the first landing on a comet in history.",
    },
    why: {
      fr: "Même quand rien ne se passe comme prévu, la science peut réussir.",
      ar: "حتى حين لا يسير شيء كما خُطّط له، يمكن للعلم أن ينجح.",
      en: "Even when nothing goes to plan, science can succeed.",
    },
    future2046: {
      fr: "En 2046, des sondes de la taille d'une main se posent en douceur sur les astéroïdes pour les étudier avant qu'ils approchent.",
      ar: "في عام 2046، تهبط مسابر بحجم كفّ اليد بلطف على الكويكبات لدراستها قبل أن تقترب.",
      en: "In 2046, hand-sized probes land gently on asteroids to study them before they come close.",
    },
    source: { label: "ESA, mission Rosetta", url: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta" },
  },
  {
    id: "ondes-gravitationnelles",
    hall: "space",
    year: 2015,
    kind: "archive",
    title: { fr: "Les ondes gravitationnelles", ar: "موجات الجاذبية", en: "Gravitational waves" },
    place: { fr: "Hanford et Livingston, États-Unis", ar: "هانفورد وليفينغستون، الولايات المتحدة", en: "Hanford and Livingston, United States" },
    text: {
      fr: "Einstein avait prédit en 1916 que l'espace-temps pouvait vibrer, mais pensait qu'on ne le mesurerait jamais. Le 14 septembre 2015, les deux détecteurs LIGO captent un frisson plus petit qu'un noyau d'atome : l'écho de deux trous noirs qui ont fusionné il y a plus d'un milliard d'années. Plus de mille scientifiques de nombreux pays ont construit et affiné ces instruments pendant des décennies. Le prix Nobel de physique 2017 salue cette découverte.",
      ar: "تنبّأ أينشتاين عام 1916 بأن الزمكان يمكن أن يهتز، لكنه ظن أن ذلك لن يُقاس أبدًا. في 14 سبتمبر 2015 التقط كاشفا LIGO رعشة أصغر من نواة الذرة: صدى ثقبين أسودين اندمجا قبل أكثر من مليار سنة. أكثر من ألف عالم من بلدان كثيرة بنوا هذه الأجهزة وحسّنوها طوال عقود. وقد كرّمت جائزة نوبل في الفيزياء لعام 2017 هذا الاكتشاف.",
      en: "Einstein predicted in 1916 that space-time could vibrate, but thought it would never be measured. On 14 September 2015, the two LIGO detectors pick up a tremor smaller than an atomic nucleus: the echo of two black holes that merged more than a billion years ago. More than a thousand scientists from many countries built and refined these instruments over decades. The 2017 Nobel Prize in Physics honours this discovery.",
    },
    why: {
      fr: "L'humanité a appris à « entendre » l'Univers, et plus seulement à le regarder.",
      ar: "تعلّمت البشرية أن «تسمع» الكون، لا أن تنظر إليه فقط.",
      en: "Humanity learned to “hear” the Universe, not only to look at it.",
    },
    future2046: {
      fr: "En 2046, trois satellites séparés de millions de kilomètres écoutent en continu les collisions de trous noirs.",
      ar: "في عام 2046، تُصغي ثلاثة أقمار صناعية تفصل بينها ملايين الكيلومترات باستمرار إلى اصطدامات الثقوب السوداء.",
      en: "In 2046, three satellites millions of kilometres apart listen continuously to black-hole collisions.",
    },
    source: { label: "Prix Nobel de physique 2017 (nobelprize.org)", url: "https://www.nobelprize.org/prizes/physics/2017/press-release/" },
  },
  {
    id: "trou-noir-m87",
    hall: "space",
    year: 2019,
    kind: "archive",
    title: { fr: "La première image d'un trou noir", ar: "أول صورة لثقب أسود", en: "The first image of a black hole" },
    place: { fr: "Huit télescopes, de l'Antarctique à Hawaï", ar: "ثمانية تلسكوبات، من القارة القطبية الجنوبية إلى هاواي", en: "Eight telescopes, from Antarctica to Hawaii" },
    text: {
      fr: "Pour photographier le trou noir au cœur de la galaxie M87, il aurait fallu un télescope grand comme la Terre. Le collectif Event Horizon Telescope en a fabriqué un « virtuel » en synchronisant huit radiotélescopes répartis sur la planète. Plus de deux cents chercheuses et chercheurs ont ensuite combiné les données, notamment grâce à des algorithmes de reconstruction d'image. Le 10 avril 2019, le monde découvre un anneau de lumière autour d'une ombre.",
      ar: "لتصوير الثقب الأسود في قلب مجرّة M87 كان يلزم تلسكوب بحجم الأرض. فصنعت مجموعة «تلسكوب أفق الحدث» تلسكوبًا «افتراضيًا» بمزامنة ثمانية تلسكوبات راديوية موزعة على الكوكب. ثم دمج أكثر من مئتي باحثة وباحث البيانات، بفضل خوارزميات لإعادة بناء الصور خصوصًا. في 10 أبريل 2019 اكتشف العالم حلقة من الضوء حول ظل.",
      en: "To photograph the black hole at the heart of the galaxy M87, you would need a telescope as big as the Earth. The Event Horizon Telescope collaboration built a “virtual” one by synchronising eight radio telescopes spread across the planet. More than two hundred researchers then combined the data, notably with image-reconstruction algorithms. On 10 April 2019, the world discovers a ring of light around a shadow.",
    },
    why: {
      fr: "Ce que personne ne pouvait voir seul, la planète entière l'a vu ensemble.",
      ar: "ما لم يكن أحد قادرًا على رؤيته وحده، رآه الكوكب كله معًا.",
      en: "What no one could see alone, the whole planet saw together.",
    },
    future2046: {
      fr: "En 2046, des télescopes en orbite filment les trous noirs comme des films, image après image.",
      ar: "في عام 2046، تصوّر تلسكوبات في المدار الثقوب السوداء كأفلام، صورةً بعد صورة.",
      en: "In 2046, orbiting telescopes film black holes like movies, frame after frame.",
    },
    source: { label: "Event Horizon Telescope", url: "https://eventhorizontelescope.org/" },
  },
  {
    id: "nettoyage-orbital",
    hall: "space",
    year: 2031,
    kind: "futur",
    title: { fr: "Le Grand Nettoyage orbital", ar: "التنظيف المداري الكبير", en: "The Great Orbital Clean-up" },
    place: { fr: "Toulouse, France, et Bangalore, Inde", ar: "تولوز، فرنسا، وبنغالور، الهند", en: "Toulouse, France, and Bangalore, India" },
    text: {
      fr: "En 2030, une collision entre deux vieux satellites déclenche une cascade de débris : la météo, le GPS et les communications de régions entières s'éteignent. Une ligue d'écoles d'ingénieurs propose une idée simple : de petits remorqueurs qui attrapent les débris avec des filets et les font brûler dans l'atmosphère. Des centaines d'étudiants les conçoivent en open source, et les agences spatiales les lancent par dizaines. En un an, les orbites essentielles redeviennent sûres.",
      ar: "في عام 2030 تسبب تصادم بين قمرين صناعيين قديمين في سلسلة من الحطام: انطفأت الأرصاد الجوية ونظام GPS والاتصالات في مناطق بأكملها. فاقترحت رابطة من مدارس الهندسة فكرة بسيطة: قاطرات صغيرة تلتقط الحطام بشباك وتجعله يحترق في الغلاف الجوي. صمّمها مئات الطلاب بشكل مفتوح المصدر، وأطلقتها وكالات الفضاء بالعشرات. وفي عام واحد عادت المدارات الأساسية آمنة.",
      en: "In 2030, a collision between two old satellites sets off a cascade of debris: weather forecasts, GPS and communications go dark across whole regions. A league of engineering schools proposes a simple idea: small tugs that catch the debris in nets and let it burn up in the atmosphere. Hundreds of students design them in open source, and space agencies launch them by the dozen. Within a year, the essential orbits are safe again.",
    },
    why: {
      fr: "Après la catastrophe, des étudiants ont rendu le ciel à nouveau utilisable.",
      ar: "بعد الكارثة، أعاد طلاب السماء صالحة للاستعمال من جديد.",
      en: "After the disaster, students made the sky usable again.",
    },
  },
  {
    id: "village-lunaire",
    hall: "space",
    year: 2038,
    kind: "futur",
    title: { fr: "Le village lunaire de Shackleton", ar: "القرية القمرية في شاكلتون", en: "The Shackleton lunar village" },
    place: { fr: "Pôle Sud de la Lune", ar: "القطب الجنوبي للقمر", en: "The Moon's South Pole" },
    text: {
      fr: "Au bord du cratère Shackleton, où la glace dort dans l'ombre éternelle, douze pays ouvrent un village partagé. Ses murs sont imprimés avec la poussière lunaire, et l'eau de la glace donne de quoi boire, respirer et fabriquer du carburant. Une règle est gravée à l'entrée : aucune nation ne possède la Lune. Les premières résidentes sont une géologue, une médecin et un mécanicien venus de trois continents.",
      ar: "على حافة فوهة شاكلتون، حيث ينام الجليد في ظل أبدي، فتحت اثنتا عشرة دولة قرية مشتركة. جدرانها مطبوعة من غبار القمر، وماء الجليد يوفّر ما يُشرب ويُتنفّس ووقودًا أيضًا. قاعدة محفورة عند المدخل: لا تملك أي أمة القمر. أول المقيمين جيولوجية وطبيبة وميكانيكي جاؤوا من ثلاث قارات.",
      en: "On the rim of Shackleton crater, where ice sleeps in eternal shadow, twelve countries open a shared village. Its walls are printed with lunar dust, and the water from the ice provides drink, air and fuel. A rule is engraved at the entrance: no nation owns the Moon. The first residents are a geologist, a doctor and a mechanic from three continents.",
    },
    why: {
      fr: "La première maison hors de la Terre appartient à tout le monde.",
      ar: "أول بيت خارج الأرض ملك للجميع.",
      en: "The first home beyond Earth belongs to everyone.",
    },
  },
  {
    id: "voile-proxima",
    hall: "space",
    year: 2045,
    kind: "futur",
    title: { fr: "Les voiles vers Proxima", ar: "الأشرعة نحو بروكسيما", en: "The sails to Proxima" },
    place: { fr: "Désert d'Atacama, Chili", ar: "صحراء أتاكاما، تشيلي", en: "Atacama Desert, Chile" },
    text: {
      fr: "Mille puces plus légères qu'un trombone, chacune portée par une voile plus fine qu'une bulle de savon, sont poussées par des lasers depuis le désert d'Atacama. Elles filent vers Proxima du Centaure, l'étoile la plus proche du Soleil, à une fraction de la vitesse de la lumière. Elles n'arriveront que dans une vingtaine d'années ; les enfants qui les ont baptisées recevront leurs premières photos. C'est le premier voyage humain vers une autre étoile.",
      ar: "ألف شريحة أخف من مشبك الورق، تحمل كلًّا منها شراع أرقّ من فقاعة الصابون، تدفعها أشعة الليزر من صحراء أتاكاما. تنطلق نحو بروكسيما سنتوري، أقرب نجم إلى الشمس، بجزء من سرعة الضوء. لن تصل إلا بعد نحو عشرين عامًا، وسيستقبل الأطفال الذين سمّوها صورها الأولى. إنها أول رحلة بشرية نحو نجم آخر.",
      en: "A thousand chips lighter than a paperclip, each carried by a sail thinner than a soap bubble, are pushed by lasers from the Atacama Desert. They race towards Proxima Centauri, the closest star to the Sun, at a fraction of the speed of light. They will arrive in about twenty years; the children who named them will receive their first pictures. It is humanity's first journey to another star.",
    },
    why: {
      fr: "Un projet lancé pour la génération suivante : la patience comme invention.",
      ar: "مشروع أُطلق من أجل الجيل التالي: الصبر بوصفه اختراعًا.",
      en: "A project launched for the next generation: patience as an invention.",
    },
  },

  /* ── Médecine et technologie ───────────────────────────────────────── */
  {
    id: "cellules-ips",
    hall: "medicine",
    year: 2006,
    kind: "archive",
    title: { fr: "Les cellules iPS", ar: "الخلايا الجذعية المستحثة (iPS)", en: "iPS cells" },
    place: { fr: "Kyoto, Japon", ar: "كيوتو، اليابان", en: "Kyoto, Japan" },
    text: {
      fr: "Shinya Yamanaka, ancien chirurgien devenu chercheur, se demande si l'on peut faire « remonter le temps » à une cellule adulte. Avec Kazutoshi Takahashi, il teste des dizaines de gènes, puis les retire un à un, jusqu'à trouver les quatre qui suffisent. En 2006, des cellules de peau de souris redeviennent des cellules capables de devenir n'importe quel tissu. Le prix Nobel de médecine 2012 récompense cette découverte.",
      ar: "تساءل شينيا ياماناكا، الجرّاح السابق الذي صار باحثًا، هل يمكن «إعادة الزمن» بخلية بالغة. جرّب مع كازوتوشي تاكاهاشي عشرات الجينات، ثم حذفها واحدًا تلو الآخر حتى وجد الأربعة التي تكفي. في عام 2006 عادت خلايا من جلد فأر لتصبح خلايا قادرة على أن تصير أي نسيج. وقد كرّمت جائزة نوبل في الطب لعام 2012 هذا الاكتشاف.",
      en: "Shinya Yamanaka, a former surgeon turned researcher, wonders whether an adult cell can be made to “turn back time”. With Kazutoshi Takahashi, he tests dozens of genes, then removes them one by one until he finds the four that are enough. In 2006, mouse skin cells become cells able to turn into any tissue again. The 2012 Nobel Prize in Medicine honours this discovery.",
    },
    why: {
      fr: "On peut réparer le corps avec ses propres cellules, sans détruire d'embryon.",
      ar: "صار بالإمكان إصلاح الجسم بخلاياه هو، دون تدمير أي جنين.",
      en: "The body can be repaired with its own cells, without destroying any embryo.",
    },
    future2046: {
      fr: "En 2046, on fait pousser une cornée ou un morceau de cœur à partir d'une simple goutte de sang du patient.",
      ar: "في عام 2046، تُستنبت قرنية أو جزء من القلب انطلاقًا من قطرة دم بسيطة من المريض.",
      en: "In 2046, a cornea or a piece of heart is grown from a single drop of the patient's blood.",
    },
    source: { label: "Prix Nobel de médecine 2012 (nobelprize.org)", url: "https://www.nobelprize.org/prizes/medicine/2012/press-release/" },
  },
  {
    id: "crispr",
    hall: "medicine",
    year: 2012,
    kind: "archive",
    title: { fr: "CRISPR-Cas9", ar: "كريسبر-كاس9 (CRISPR-Cas9)", en: "CRISPR-Cas9" },
    place: { fr: "Berkeley, États-Unis, et Umeå, Suède", ar: "بيركلي، الولايات المتحدة، وأوميو، السويد", en: "Berkeley, United States, and Umeå, Sweden" },
    text: {
      fr: "Emmanuelle Charpentier étudie comment une bactérie se défend contre les virus. Avec Jennifer Doudna, rencontrée lors d'un congrès, elle comprend que ce système de défense peut couper l'ADN à un endroit choisi, comme des ciseaux. En 2012, elles publient la méthode : réécrire un gène devient simple, rapide et peu coûteux. Le prix Nobel de chimie 2020 fait d'elles les premières femmes à le partager à deux.",
      ar: "كانت إيمانويل شاربنتييه تدرس كيف تدافع بكتيريا عن نفسها ضد الفيروسات. ومع جينيفر دودنا، التي التقتها في مؤتمر، فهمت أن نظام الدفاع هذا يمكنه قصّ الحمض النووي في موضع مختار، كالمقص. في عام 2012 نشرتا الطريقة: صارت إعادة كتابة جين أمرًا بسيطًا وسريعًا وقليل التكلفة. وجعلت منهما جائزة نوبل في الكيمياء لعام 2020 أول امرأتين تتقاسمانها.",
      en: "Emmanuelle Charpentier studies how a bacterium defends itself against viruses. With Jennifer Doudna, whom she met at a conference, she realises that this defence system can cut DNA at a chosen place, like scissors. In 2012, they publish the method: rewriting a gene becomes simple, fast and cheap. The 2020 Nobel Prize in Chemistry makes them the first two women to share it.",
    },
    why: {
      fr: "Une curiosité sur les bactéries est devenue l'outil le plus puissant de la biologie.",
      ar: "فضول حول البكتيريا صار أقوى أداة في علم الأحياء.",
      en: "Curiosity about bacteria became the most powerful tool in biology.",
    },
    future2046: {
      fr: "En 2046, une seule injection guérit plusieurs maladies héréditaires du sang, dans les hôpitaux du monde entier.",
      ar: "في عام 2046، حقنة واحدة تشفي عدة أمراض دم وراثية، في مستشفيات العالم كله.",
      en: "In 2046, a single injection cures several inherited blood diseases, in hospitals all over the world.",
    },
    source: { label: "Prix Nobel de chimie 2020 (nobelprize.org)", url: "https://www.nobelprize.org/prizes/chemistry/2020/press-release/" },
  },
  {
    id: "vaccins-arnm",
    hall: "medicine",
    year: 2020,
    kind: "archive",
    title: { fr: "Les vaccins à ARN messager", ar: "لقاحات الحمض النووي الريبي المرسال", en: "mRNA vaccines" },
    place: { fr: "Philadelphie, États-Unis", ar: "فيلادلفيا، الولايات المتحدة", en: "Philadelphia, United States" },
    text: {
      fr: "Pendant des années, Katalin Karikó voit ses projets sur l'ARN messager refusés et ses financements coupés. Avec l'immunologiste Drew Weissman, rencontré devant une photocopieuse, elle trouve en 2005 comment rendre cet ARN tolérable par le corps. Quand la pandémie de Covid-19 éclate, ce travail permet de concevoir des vaccins en quelques semaines, disponibles dès décembre 2020. Le prix Nobel de médecine 2023 leur est attribué.",
      ar: "طوال سنوات رأت كاتالين كاريكو مشاريعها حول الحمض النووي الريبي المرسال تُرفض وتمويلها يُقطع. ومع عالم المناعة درو وايزمان، الذي التقته أمام آلة نسخ، وجدت عام 2005 كيف تجعل الجسم يتحمّل هذا الحمض. وحين اندلعت جائحة كوفيد-19، سمح هذا العمل بتصميم لقاحات في بضعة أسابيع، متاحة منذ ديسمبر 2020. ونالا جائزة نوبل في الطب لعام 2023.",
      en: "For years, Katalin Karikó saw her messenger-RNA projects rejected and her funding cut. With immunologist Drew Weissman, whom she met by a photocopier, she found in 2005 how to make this RNA tolerable to the body. When the Covid-19 pandemic broke out, this work made it possible to design vaccines in a few weeks, available from December 2020. They received the 2023 Nobel Prize in Medicine.",
    },
    why: {
      fr: "L'obstination d'une chercheuse a sauvé des millions de vies.",
      ar: "عناد باحثة أنقذ ملايين الأرواح.",
      en: "One researcher's persistence saved millions of lives.",
    },
    future2046: {
      fr: "En 2046, un vaccin contre un nouveau virus est prêt en cent jours et fabriqué sur chaque continent.",
      ar: "في عام 2046، يكون لقاح ضد فيروس جديد جاهزًا في مئة يوم ويُصنع في كل قارة.",
      en: "In 2046, a vaccine against a new virus is ready in a hundred days and made on every continent.",
    },
    source: { label: "Prix Nobel de médecine 2023 (nobelprize.org)", url: "https://www.nobelprize.org/prizes/medicine/2023/press-release/" },
  },
  {
    id: "vaccin-grippe-universel",
    hall: "medicine",
    year: 2028,
    kind: "futur",
    title: { fr: "Le vaccin universel contre la grippe", ar: "اللقاح الشامل ضد الإنفلونزا", en: "The universal flu vaccine" },
    place: { fr: "Dakar, Sénégal", ar: "داكار، السنغال", en: "Dakar, Senegal" },
    text: {
      fr: "En 2027, une grippe nouvelle remplit les hôpitaux de dizaines de pays. Une équipe de Dakar, épaulée par des laboratoires de quatre continents, vise la partie du virus qui ne change jamais. Le vaccin protège contre toutes les grippes connues pour plusieurs années, et sa recette est partagée sans brevet. Il est produit dans des usines régionales, pour que personne n'attende son tour.",
      ar: "في عام 2027 ملأت إنفلونزا جديدة المستشفيات في عشرات البلدان. فاستهدف فريق في داكار، تسانده مختبرات من أربع قارات، الجزء من الفيروس الذي لا يتغير أبدًا. يحمي اللقاح من كل أنواع الإنفلونزا المعروفة لعدة سنوات، ووصفته مشتركة دون براءة اختراع. ويُنتَج في مصانع إقليمية، كي لا ينتظر أحد دوره.",
      en: "In 2027, a new flu fills hospitals in dozens of countries. A team in Dakar, backed by laboratories on four continents, targets the part of the virus that never changes. The vaccine protects against every known flu for several years, and its recipe is shared without a patent. It is made in regional factories, so that no one waits their turn.",
    },
    why: {
      fr: "La pandémie suivante a été arrêtée par le partage, pas par la concurrence.",
      ar: "أُوقفت الجائحة التالية بالمشاركة، لا بالمنافسة.",
      en: "The next pandemic was stopped by sharing, not by competition.",
    },
  },
  {
    id: "antibiotiques-ia",
    hall: "medicine",
    year: 2035,
    kind: "futur",
    title: { fr: "Les antibiotiques venus des sols", ar: "المضادات الحيوية القادمة من التربة", en: "Antibiotics from the soil" },
    place: { fr: "Réseau d'écoles, 80 pays", ar: "شبكة مدارس، 80 بلدًا", en: "A network of schools, 80 countries" },
    text: {
      fr: "En 2034, des bactéries résistantes à tous les antibiotiques se répandent dans les hôpitaux. Des lycéens de quatre-vingts pays prélèvent de la terre près de chez eux et l'envoient à un laboratoire ouvert. Une IA analyse les microbes de ces échantillons et repère des molécules inconnues qui tuent les bactéries résistantes. Trois nouveaux antibiotiques naissent ainsi, dont l'un vient d'un jardin d'école à Recife.",
      ar: "في عام 2034 انتشرت في المستشفيات بكتيريا مقاومة لكل المضادات الحيوية. فأخذ تلاميذ ثانويات من ثمانين بلدًا عيّنات من تربة قرب بيوتهم وأرسلوها إلى مختبر مفتوح. حلّل ذكاء اصطناعي ميكروبات هذه العيّنات واكتشف جزيئات مجهولة تقتل البكتيريا المقاومة. هكذا وُلدت ثلاثة مضادات حيوية جديدة، أحدها من حديقة مدرسة في ريسيفي.",
      en: "In 2034, bacteria resistant to every antibiotic spread through hospitals. High-school students in eighty countries collect soil near their homes and send it to an open laboratory. An AI analyses the microbes in these samples and spots unknown molecules that kill the resistant bacteria. Three new antibiotics are born this way, one of them from a school garden in Recife.",
    },
    why: {
      fr: "Des milliers d'élèves ont participé à une découverte qui sauve des vies.",
      ar: "شارك آلاف التلاميذ في اكتشاف ينقذ الأرواح.",
      en: "Thousands of pupils took part in a life-saving discovery.",
    },
  },
  {
    id: "organes-imprimes",
    hall: "medicine",
    year: 2043,
    kind: "futur",
    title: { fr: "Les reins imprimés", ar: "الكلى المطبوعة", en: "Printed kidneys" },
    place: { fr: "São Paulo, Brésil", ar: "ساو باولو، البرازيل", en: "São Paulo, Brazil" },
    text: {
      fr: "Pendant des décennies, des malades ont attendu des années un rein compatible. À São Paulo, une équipe imprime enfin un rein complet, couche par couche, avec les propres cellules du patient. Le corps ne le rejette pas, car il le reconnaît comme le sien. En 2046, les listes d'attente pour une greffe de rein ont presque disparu.",
      ar: "طوال عقود انتظر مرضى سنوات للحصول على كلية متوافقة. في ساو باولو طبع فريق أخيرًا كلية كاملة، طبقةً بعد طبقة، بخلايا المريض نفسه. لا يرفضها الجسم لأنه يتعرّف عليها كجزء منه. وفي عام 2046 كادت قوائم انتظار زراعة الكلى تختفي.",
      en: "For decades, patients waited years for a compatible kidney. In São Paulo, a team finally prints a complete kidney, layer by layer, with the patient's own cells. The body does not reject it, because it recognises it as its own. By 2046, waiting lists for kidney transplants have almost disappeared.",
    },
    why: {
      fr: "Personne ne devrait mourir en attendant un organe.",
      ar: "لا ينبغي أن يموت أحد وهو ينتظر عضوًا.",
      en: "No one should die waiting for an organ.",
    },
  },

  /* ── Environnement et énergie ──────────────────────────────────────── */
  {
    id: "perovskite",
    hall: "environment",
    year: 2009,
    kind: "archive",
    title: { fr: "Les cellules solaires pérovskites", ar: "الخلايا الشمسية البيروفسكايت", en: "Perovskite solar cells" },
    place: { fr: "Yokohama, Japon", ar: "يوكوهاما، اليابان", en: "Yokohama, Japan" },
    text: {
      fr: "Tsutomu Miyasaka et son équipe, dans une petite université de Yokohama, essaient un cristal appelé pérovskite pour capter la lumière. En 2009, leur première cellule ne transforme que 3,8 % du soleil en électricité, et elle s'abîme vite. Mais le matériau est bon marché et facile à fabriquer : des laboratoires du monde entier s'en emparent. En une quinzaine d'années, son rendement rivalise avec celui du silicium.",
      ar: "جرّب تسوتومو ميازاكا وفريقه، في جامعة صغيرة في يوكوهاما، بلّورة تُسمّى البيروفسكايت لالتقاط الضوء. في عام 2009 لم تكن خليتهم الأولى تحوّل سوى 3.8% من ضوء الشمس إلى كهرباء، وكانت تتلف بسرعة. لكن المادة رخيصة وسهلة الصنع، فتلقّفتها مختبرات العالم كله. وفي نحو خمسة عشر عامًا صار مردودها ينافس مردود السيليكون.",
      en: "Tsutomu Miyasaka and his team, at a small university in Yokohama, try a crystal called perovskite to capture light. In 2009, their first cell turns only 3.8% of sunlight into electricity, and it wears out quickly. But the material is cheap and easy to make: laboratories all over the world seize on it. Within about fifteen years, its efficiency rivals that of silicon.",
    },
    why: {
      fr: "Un résultat modeste, partagé, peut devenir une révolution de l'énergie.",
      ar: "نتيجة متواضعة، حين تُشارك، يمكن أن تصبح ثورة في الطاقة.",
      en: "A modest result, once shared, can become an energy revolution.",
    },
    future2046: {
      fr: "En 2046, des films solaires aussi fins que du papier couvrent les fenêtres, les toits et même les tentes.",
      ar: "في عام 2046، أغشية شمسية رقيقة كالورق تكسو النوافذ والأسطح وحتى الخيام.",
      en: "In 2046, solar films as thin as paper cover windows, roofs and even tents.",
    },
    source: { label: "Kojima, Teshima, Shirai & Miyasaka, JACS 2009", url: "https://en.wikipedia.org/wiki/Perovskite_solar_cell" },
  },
  {
    id: "accord-paris",
    hall: "environment",
    year: 2015,
    kind: "archive",
    title: { fr: "L'Accord de Paris", ar: "اتفاق باريس", en: "The Paris Agreement" },
    place: { fr: "Le Bourget, Paris, France", ar: "لوبورجيه، باريس، فرنسا", en: "Le Bourget, Paris, France" },
    text: {
      fr: "Le 12 décembre 2015, après deux semaines de négociations à la COP21, les 195 pays présents adoptent un même texte. Pour la première fois, presque tous les pays s'engagent à limiter le réchauffement bien en dessous de 2 °C. Chaque pays fixe ses propres objectifs et doit les revoir à la hausse tous les cinq ans. Les îles menacées par la montée des eaux obtiennent qu'on vise aussi 1,5 °C.",
      ar: "في 12 ديسمبر 2015، بعد أسبوعين من المفاوضات في مؤتمر COP21، اعتمدت الدول الـ195 الحاضرة نصًّا واحدًا. لأول مرة تلتزم كل الدول تقريبًا بحصر الاحترار دون درجتين مئويتين بكثير. تحدد كل دولة أهدافها بنفسها وعليها رفعها كل خمس سنوات. ونالت الجزر المهددة بارتفاع مستوى البحر أن يُستهدف أيضًا حدّ 1.5 درجة.",
      en: "On 12 December 2015, after two weeks of negotiations at COP21, the 195 countries present adopt the same text. For the first time, almost every country commits to keeping warming well below 2 °C. Each country sets its own targets and must raise them every five years. Islands threatened by rising seas win the aim of 1.5 °C as well.",
    },
    why: {
      fr: "Le climat est devenu l'affaire de tous les pays à la fois.",
      ar: "صار المناخ شأن كل الدول في آن واحد.",
      en: "The climate became every country's business at once.",
    },
    future2046: {
      fr: "En 2046, les émissions mondiales ont été divisées par trois, et chaque pays publie son bilan carbone en direct.",
      ar: "في عام 2046، قُسمت الانبعاثات العالمية على ثلاثة، وتنشر كل دولة حصيلتها الكربونية مباشرة.",
      en: "In 2046, world emissions have been cut by two thirds, and every country publishes its carbon balance live.",
    },
    source: { label: "Nations unies, CCNUCC", url: "https://unfccc.int/process-and-meetings/the-paris-agreement" },
  },
  {
    id: "bacterie-plastique",
    hall: "environment",
    year: 2016,
    kind: "archive",
    title: { fr: "La bactérie qui mange le plastique", ar: "البكتيريا التي تأكل البلاستيك", en: "The plastic-eating bacterium" },
    place: { fr: "Sakai et Kyoto, Japon", ar: "ساكاي وكيوتو، اليابان", en: "Sakai and Kyoto, Japan" },
    text: {
      fr: "Une équipe japonaise prélève des échantillons de boue autour d'une usine de recyclage de bouteilles à Sakai. Par chance, elle y trouve une bactérie inconnue qui se nourrit de PET, le plastique des bouteilles. Publiée en 2016, la découverte montre que la nature commence déjà à s'adapter à nos déchets. Elle est baptisée Ideonella sakaiensis, du nom de la ville.",
      ar: "أخذ فريق ياباني عيّنات من الطين حول مصنع لإعادة تدوير القوارير في ساكاي. وبضربة حظ، وجد فيها بكتيريا مجهولة تتغذى على PET، بلاستيك القوارير. أظهر هذا الاكتشاف المنشور عام 2016 أن الطبيعة بدأت تتكيف مع نفاياتنا. وسُمّيت Ideonella sakaiensis نسبةً إلى المدينة.",
      en: "A Japanese team collects mud samples around a bottle-recycling plant in Sakai. By luck, they find an unknown bacterium that feeds on PET, the plastic of bottles. Published in 2016, the discovery shows that nature is already starting to adapt to our waste. It is named Ideonella sakaiensis, after the city.",
    },
    why: {
      fr: "Une trouvaille de hasard ouvre une piste pour recycler sans fin.",
      ar: "اكتشاف بالصدفة يفتح طريقًا لإعادة التدوير بلا نهاية.",
      en: "A lucky find opens a path to endless recycling.",
    },
    future2046: {
      fr: "En 2046, des enzymes issues de cette bactérie recyclent les bouteilles à l'infini, dans des usines à température ambiante.",
      ar: "في عام 2046، إنزيمات مستخلصة من هذه البكتيريا تعيد تدوير القوارير بلا نهاية، في مصانع بدرجة حرارة عادية.",
      en: "In 2046, enzymes from this bacterium recycle bottles endlessly, in factories at room temperature.",
    },
    source: { label: "Yoshida et al., Science 2016", url: "https://en.wikipedia.org/wiki/Ideonella_sakaiensis" },
  },
  {
    id: "villes-eponges",
    hall: "environment",
    year: 2030,
    kind: "futur",
    title: { fr: "Les villes-éponges", ar: "المدن الإسفنجية", en: "Sponge cities" },
    place: { fr: "Rotterdam, Pays-Bas, et Dacca, Bangladesh", ar: "روتردام، هولندا، ودكا، بنغلاديش", en: "Rotterdam, Netherlands, and Dhaka, Bangladesh" },
    text: {
      fr: "En 2029, des pluies extrêmes inondent des dizaines de grandes villes en une seule saison. Rotterdam et Dacca, qui vivent avec l'eau depuis toujours, partagent leurs solutions : rues perméables, parcs qui se remplissent comme des bassins, toits plantés. Des habitants forment des équipes de quartier pour transformer les parkings en jardins de pluie. Les villes n'empêchent plus l'eau : elles la boivent.",
      ar: "في عام 2029 أغرقت أمطار شديدة عشرات المدن الكبرى في موسم واحد. فتقاسمت روتردام ودكا، اللتان تعيشان مع الماء منذ الأزل، حلولهما: شوارع نفّاذة، وحدائق تمتلئ كالأحواض، وأسطح مزروعة. وشكّل السكان فرقًا في الأحياء لتحويل المواقف إلى حدائق للمطر. لم تعد المدن تصدّ الماء، بل صارت تشربه.",
      en: "In 2029, extreme rains flood dozens of big cities in a single season. Rotterdam and Dhaka, which have always lived with water, share their solutions: permeable streets, parks that fill like basins, planted roofs. Residents form neighbourhood teams to turn car parks into rain gardens. Cities no longer hold the water back: they drink it.",
    },
    why: {
      fr: "S'adapter au climat, c'est aussi apprendre des villes qui le font depuis longtemps.",
      ar: "التكيّف مع المناخ يعني أيضًا التعلّم من المدن التي تفعل ذلك منذ زمن.",
      en: "Adapting to the climate also means learning from cities that have done it for a long time.",
    },
  },
  {
    id: "beton-respire",
    hall: "environment",
    year: 2036,
    kind: "futur",
    title: { fr: "Le béton qui respire", ar: "الخرسانة التي تتنفس", en: "Breathing concrete" },
    place: { fr: "Casablanca, Maroc", ar: "الدار البيضاء، المغرب", en: "Casablanca, Morocco" },
    text: {
      fr: "Le ciment produisait à lui seul près d'un douzième du CO₂ mondial. Une ingénieure de Casablanca et un collectif de maçons mettent au point un béton qui, en séchant, absorbe le CO₂ de l'air au lieu d'en rejeter. Il se fabrique avec des déchets de chantier et de l'argile locale. Chaque nouvel immeuble devient un petit puits de carbone.",
      ar: "كان الإسمنت وحده ينتج نحو جزء من اثني عشر من ثاني أكسيد الكربون في العالم. فطوّرت مهندسة من الدار البيضاء ومجموعة من البنّائين خرسانة تمتص، وهي تجف، ثاني أكسيد الكربون من الهواء بدل أن تطلقه. تُصنع من مخلفات البناء ومن الطين المحلي. فصار كل مبنى جديد بئرًا صغيرة للكربون.",
      en: "Cement alone produced nearly a twelfth of the world's CO₂. An engineer from Casablanca and a collective of masons develop a concrete that, as it sets, absorbs CO₂ from the air instead of releasing it. It is made from building waste and local clay. Every new building becomes a small carbon sink.",
    },
    why: {
      fr: "Construire n'abîme plus le climat : cela le répare un peu.",
      ar: "لم يعد البناء يضرّ بالمناخ، بل يصلحه قليلًا.",
      en: "Building no longer harms the climate: it mends it a little.",
    },
  },
  {
    id: "mediterranee-propre",
    hall: "environment",
    year: 2044,
    kind: "futur",
    title: { fr: "La Méditerranée sans plastique", ar: "المتوسط بلا بلاستيك", en: "A plastic-free Mediterranean" },
    place: { fr: "De Marseille à Alexandrie", ar: "من مرسيليا إلى الإسكندرية", en: "From Marseille to Alexandria" },
    text: {
      fr: "Pêcheurs, plongeurs et écoles des vingt-deux pays riverains ramassent les déchets pendant dix ans. Les plastiques récoltés sont digérés par des enzymes issues de la bactérie découverte à Sakai en 2016, puis transformés en bouteilles neuves. Les ports interdisent les emballages jetables. En 2044, les scientifiques ne trouvent presque plus de microplastiques dans l'eau.",
      ar: "طوال عشر سنوات جمع صيادون وغواصون ومدارس من الدول الاثنتين والعشرين المطلة على المتوسط النفايات. وهُضمت المواد البلاستيكية المجمّعة بإنزيمات مستخلصة من البكتيريا المكتشفة في ساكاي عام 2016، ثم حُوّلت إلى قوارير جديدة. ومنعت الموانئ الأغلفة التي تُستعمل مرة واحدة. وفي عام 2044 لم يعد العلماء يجدون تقريبًا أي جسيمات بلاستيكية دقيقة في الماء.",
      en: "Fishers, divers and schools from the twenty-two countries around the sea collect waste for ten years. The plastics gathered are digested by enzymes from the bacterium found in Sakai in 2016, then turned into new bottles. Ports ban single-use packaging. By 2044, scientists find almost no microplastics left in the water.",
    },
    why: {
      fr: "Une mer entière sauvée par ceux qui vivent sur ses rives.",
      ar: "بحر بأكمله أنقذه من يعيشون على ضفافه.",
      en: "A whole sea saved by those who live on its shores.",
    },
  },

  /* ── Inventions du futur (et inventeurs d'aujourd'hui) ─────────────── */
  {
    id: "nuit-de-l-info",
    hall: "future",
    year: 2007,
    kind: "archive",
    title: { fr: "La première Nuit de l'Info", ar: "أول «ليلة المعلوماتية»", en: "The first Nuit de l'Info" },
    place: { fr: "France", ar: "فرنسا", en: "France" },
    text: {
      // TODO verify: first edition held in December 2007.
      fr: "En 2007, des enseignants et des associations lancent un défi un peu fou : coder toute une nuit, du coucher au lever du soleil, en équipes d'étudiants. Le sujet n'est révélé qu'au départ, et des entreprises et des associations proposent des défis en plus. Ce qui compte n'est pas de gagner seul, mais d'apprendre, de partager et de s'amuser. En 2026, la Nuit de l'Info fête sa vingtième édition.",
      ar: "في عام 2007 أطلق مدرّسون وجمعيات تحديًا مجنونًا بعض الشيء: البرمجة طوال ليلة كاملة، من غروب الشمس إلى شروقها، في فرق من الطلاب. لا يُكشف الموضوع إلا عند الانطلاق، وتقترح شركات وجمعيات تحديات إضافية. المهم ليس أن تفوز وحدك، بل أن تتعلّم وتشارك وتستمتع. وفي عام 2026 تحتفل «ليلة المعلوماتية» بدورتها العشرين.",
      en: "In 2007, teachers and associations launch a slightly crazy challenge: coding all night, from sunset to sunrise, in teams of students. The subject is only revealed at the start, and companies and associations add extra challenges. What matters is not winning alone, but learning, sharing and having fun. In 2026, the Nuit de l'Info celebrates its twentieth edition.",
    },
    why: {
      fr: "Une nuit par an, des milliers d'étudiants découvrent qu'ils peuvent construire ensemble.",
      ar: "ليلة في السنة يكتشف فيها آلاف الطلاب أنهم قادرون على البناء معًا.",
      en: "One night a year, thousands of students discover they can build together.",
    },
    future2046: {
      fr: "En 2046, la 40e Nuit de l'Info réunit des équipes sur tous les continents, et une sur la Lune.",
      ar: "في عام 2046، تجمع الدورة الأربعون من «ليلة المعلوماتية» فرقًا في كل القارات، وفريقًا على القمر.",
      en: "In 2046, the 40th Nuit de l'Info brings together teams on every continent, and one on the Moon.",
    },
    source: { label: "La Nuit de l'Info", url: "https://www.nuitdelinfo.com/" },
  },
  {
    id: "raspberry-pi",
    hall: "future",
    year: 2012,
    kind: "archive",
    title: { fr: "Le Raspberry Pi", ar: "راسبيري باي (Raspberry Pi)", en: "The Raspberry Pi" },
    place: { fr: "Cambridge, Royaume-Uni", ar: "كامبريدج، المملكة المتحدة", en: "Cambridge, United Kingdom" },
    text: {
      fr: "Eben Upton et ses collègues de Cambridge remarquent que de moins en moins de lycéens savent programmer. Leur idée : un ordinateur complet, grand comme une carte de crédit, vendu environ 35 dollars. Lancé en février 2012, il est d'abord pensé pour les écoles, mais les bricoleurs du monde entier s'en emparent. Stations météo, robots, consoles de jeu : des millions de projets naissent sur cette petite carte.",
      ar: "لاحظ إيبن أبتون وزملاؤه في كامبريدج أن عدد تلاميذ الثانوية الذين يعرفون البرمجة يتناقص. فكانت فكرتهم: حاسوب كامل بحجم بطاقة الائتمان، يُباع بنحو 35 دولارًا. أُطلق في فبراير 2012 وكان موجّهًا أولًا للمدارس، لكن هواة الصنع في العالم كله تلقّفوه. محطات أرصاد، وروبوتات، وأجهزة ألعاب: ملايين المشاريع وُلدت على هذه البطاقة الصغيرة.",
      en: "Eben Upton and his colleagues in Cambridge notice that fewer and fewer school pupils know how to program. Their idea: a complete computer the size of a credit card, sold for about 35 dollars. Launched in February 2012, it is first meant for schools, but tinkerers all over the world seize on it. Weather stations, robots, game consoles: millions of projects are born on this little board.",
    },
    why: {
      fr: "Un ordinateur bon marché a rendu l'invention accessible à tout le monde.",
      ar: "حاسوب رخيص جعل الاختراع في متناول الجميع.",
      en: "A cheap computer put invention within everyone's reach.",
    },
    future2046: {
      fr: "En 2046, chaque élève reçoit en primaire un kit d'atelier pour réparer et inventer ses propres objets.",
      ar: "في عام 2046، يتلقى كل تلميذ في المرحلة الابتدائية عدّة ورشة لإصلاح أشيائه واختراعها بنفسه.",
      en: "In 2046, every primary pupil receives a workshop kit to repair and invent their own objects.",
    },
    source: { label: "Raspberry Pi Foundation", url: "https://www.raspberrypi.org/about/" },
  },
  {
    id: "e-nable",
    hall: "future",
    year: 2013,
    kind: "archive",
    title: { fr: "Les mains imprimées d'e-NABLE", ar: "الأيدي المطبوعة لمجتمع e-NABLE", en: "The printed hands of e-NABLE" },
    place: { fr: "États-Unis et Afrique du Sud, puis le monde entier", ar: "الولايات المتحدة وجنوب أفريقيا، ثم العالم كله", en: "United States and South Africa, then the whole world" },
    text: {
      // TODO verify: dates of Robohand (2012) and of the e-NABLE community (2013).
      fr: "Richard Van As, menuisier sud-africain, a perdu des doigts dans un accident de travail. Avec Ivan Owen, un artiste américain qui fabrique des mains mécaniques pour le théâtre, il conçoit à distance une prothèse simple, puis ils publient les plans gratuitement. Des bénévoles équipés d'imprimantes 3D se regroupent alors dans le réseau e-NABLE. Ils impriment des mains pour des enfants du monde entier, pour le prix de quelques dizaines d'euros de plastique.",
      ar: "فقد ريتشارد فان آس، النجار الجنوب أفريقي، أصابعه في حادث عمل. ومع إيفان أوين، الفنان الأمريكي الذي يصنع أيادي ميكانيكية للمسرح، صمّم عن بعد طرفًا اصطناعيًا بسيطًا، ثم نشرا المخططات مجانًا. فتجمّع متطوعون يملكون طابعات ثلاثية الأبعاد في شبكة e-NABLE. وصاروا يطبعون أيادي لأطفال من العالم كله، بثمن بضع عشرات من اليوروهات من البلاستيك.",
      en: "Richard Van As, a South African carpenter, lost fingers in a work accident. With Ivan Owen, an American artist who builds mechanical hands for the stage, he designs a simple prosthesis at a distance, then they publish the plans for free. Volunteers with 3D printers then come together in the e-NABLE network. They print hands for children all over the world, for the price of a few tens of euros of plastic.",
    },
    why: {
      fr: "Un menuisier, un artiste et des bénévoles ont changé la vie de milliers d'enfants.",
      ar: "نجار وفنان ومتطوعون غيّروا حياة آلاف الأطفال.",
      en: "A carpenter, an artist and volunteers changed the lives of thousands of children.",
    },
    future2046: {
      fr: "En 2046, des prothèses imprimées sentent le toucher et grandissent avec l'enfant.",
      ar: "في عام 2046، أطراف اصطناعية مطبوعة تحسّ باللمس وتكبر مع الطفل.",
      en: "In 2046, printed prostheses sense touch and grow with the child.",
    },
    source: { label: "e-NABLE (Enabling The Future)", url: "https://enablingthefuture.org/" },
  },
  {
    id: "ateliers-reparation",
    hall: "future",
    year: 2032,
    kind: "futur",
    title: { fr: "Les ateliers de réparation universels", ar: "ورشات الإصلاح الشاملة", en: "Universal repair workshops" },
    place: { fr: "Marseille, France", ar: "مرسيليا، فرنسا", en: "Marseille, France" },
    text: {
      fr: "En 2031, une pénurie de puces électroniques bloque la fabrication de téléphones et de machines pendant des mois. À Marseille, un collectif de réparateurs ouvre un atelier où chacun apprend à démonter, réparer et améliorer ses objets. Une loi oblige ensuite les fabricants à publier les plans et les pièces de tout ce qu'ils vendent. En 2046, chaque quartier a son atelier, et un téléphone dure quinze ans.",
      ar: "في عام 2031 عطّل نقص في الرقائق الإلكترونية صناعة الهواتف والآلات لأشهر. في مرسيليا فتحت مجموعة من المصلّحين ورشة يتعلّم فيها كل شخص تفكيك أشيائه وإصلاحها وتحسينها. ثم ألزم قانون المصنّعين بنشر مخططات وقطع كل ما يبيعونه. وفي عام 2046 صار لكل حي ورشته، ويدوم الهاتف خمسة عشر عامًا.",
      en: "In 2031, a shortage of electronic chips halts the making of phones and machines for months. In Marseille, a collective of repairers opens a workshop where anyone learns to take apart, fix and improve their things. A law then requires manufacturers to publish the plans and parts of everything they sell. By 2046, every neighbourhood has its workshop, and a phone lasts fifteen years.",
    },
    why: {
      fr: "La pénurie a appris à réparer plutôt qu'à jeter.",
      ar: "علّم النقصُ الإصلاحَ بدل الرمي.",
      en: "The shortage taught people to repair rather than throw away.",
    },
  },
  {
    id: "maisons-terre",
    hall: "future",
    year: 2039,
    kind: "futur",
    title: { fr: "Les maisons de terre imprimées", ar: "البيوت الطينية المطبوعة", en: "Printed earth houses" },
    place: { fr: "Ouarzazate, Maroc", ar: "ورزازات، المغرب", en: "Ouarzazate, Morocco" },
    text: {
      fr: "Les sécheresses et les tempêtes ont poussé des millions de familles à quitter leur région. Des architectes et des artisans du Sud marocain associent un savoir ancien, la construction en terre crue, à des imprimantes géantes qui tiennent dans un camion. En deux jours, une maison fraîche l'été et chaude l'hiver sort du sol, avec la terre du lieu. Les familles accueillies participent à l'impression de leur propre maison.",
      ar: "دفعت موجات الجفاف والعواصف ملايين الأسر إلى مغادرة مناطقها. فجمع معماريون وحرفيون من الجنوب المغربي بين معرفة قديمة، هي البناء بالطين النيء، وطابعات عملاقة تتسع في شاحنة. في يومين يرتفع من الأرض بيت بارد صيفًا ودافئ شتاءً، بتراب المكان نفسه. وتشارك الأسر المستقبَلة في طباعة بيتها بنفسها.",
      en: "Droughts and storms have forced millions of families to leave their region. Architects and craftspeople from southern Morocco combine an ancient know-how, raw-earth building, with giant printers that fit in a truck. In two days, a house that is cool in summer and warm in winter rises from the ground, made of the local earth. The families who are welcomed help print their own house.",
    },
    why: {
      fr: "Le plus ancien matériau du monde a abrité les réfugiés du climat.",
      ar: "أقدم مادة في العالم آوت لاجئي المناخ.",
      en: "The world's oldest material sheltered climate refugees.",
    },
  },
  {
    id: "nuit-de-l-info-40",
    hall: "future",
    year: 2046,
    kind: "futur",
    title: { fr: "La 40e Nuit de l'Info", ar: "الدورة الأربعون من «ليلة المعلوماتية»", en: "The 40th Nuit de l'Info" },
    place: { fr: "Partout sur Terre, et au village lunaire", ar: "في كل مكان على الأرض، وفي القرية القمرية", en: "All over the Earth, and at the lunar village" },
    text: {
      fr: "Quarante ans après la première, la Nuit de l'Info rassemble des équipes de tous les continents, reliées en direct. Pour la première fois, une équipe code depuis le village lunaire de Shackleton, avec un décalage d'une seconde et demie. Le sujet de l'année : construire le musée des réussites de 2046 à 2086. Certains participants étaient des Nuitudiants de 2026 ; ils sont aujourd'hui les mentors.",
      ar: "بعد أربعين عامًا من الأولى، تجمع «ليلة المعلوماتية» فرقًا من كل القارات، متصلة مباشرة. ولأول مرة يبرمج فريق من القرية القمرية في شاكلتون، بتأخير ثانية ونصف. موضوع السنة: بناء متحف إنجازات الفترة من 2046 إلى 2086. بعض المشاركين كانوا من طلاب ليلة 2026، وهم اليوم المرشدون.",
      en: "Forty years after the first one, the Nuit de l'Info brings together teams from every continent, linked live. For the first time, a team codes from the Shackleton lunar village, with a one-and-a-half-second delay. The subject of the year: build the museum of achievements from 2046 to 2086. Some participants were Nuitudiants in 2026; today they are the mentors.",
    },
    why: {
      fr: "Ceux qui ont rêvé 2046 en 2026 sont devenus ceux qui le transmettent.",
      ar: "من حلموا بعام 2046 في 2026 صاروا هم من ينقلونه.",
      en: "Those who dreamed of 2046 in 2026 became the ones who pass it on.",
    },
  },
  /* ── Humanité et société ───────────────────────────────────────────── */
  {
    id: "khan-academy",
    hall: "humanity",
    year: 2008,
    kind: "archive",
    title: { fr: "Khan Academy", ar: "أكاديمية خان (Khan Academy)", en: "Khan Academy" },
    place: { fr: "Boston et Mountain View, États-Unis", ar: "بوسطن وماونتن فيو، الولايات المتحدة", en: "Boston and Mountain View, United States" },
    text: {
      // TODO verify: the first lessons by phone in 2004, and the cousins preferring the videos.
      fr: "En 2004, Salman Khan, analyste financier, aide à distance sa jeune cousine Nadia en mathématiques, au téléphone. D'autres cousins demandent son aide, alors il enregistre ses leçons et les met sur YouTube. Surprise : ses cousins préfèrent la vidéo, qu'ils peuvent arrêter et revoir sans gêne, et des inconnus du monde entier la regardent aussi. En 2008, il crée Khan Academy, une école en ligne gratuite pour tous, puis quitte son travail pour s'y consacrer.",
      ar: "في عام 2004 كان سلمان خان، المحلّل المالي، يساعد ابنة عمّه الصغيرة نادية في الرياضيات عن بُعد، عبر الهاتف. طلب أقارب آخرون مساعدته، فصار يسجّل دروسه وينشرها على يوتيوب. والمفاجأة أن أقاربه فضّلوا الفيديو، لأنهم يستطيعون إيقافه وإعادته دون حرج، وصار غرباء من العالم كله يشاهدونه أيضًا. في عام 2008 أسّس أكاديمية خان، مدرسةً مجانية على الإنترنت للجميع، ثم ترك عمله ليتفرّغ لها.",
      en: "In 2004, Salman Khan, a financial analyst, helps his young cousin Nadia with maths from afar, over the phone. Other cousins ask for help, so he records his lessons and puts them on YouTube. Surprise: his cousins prefer the video, which they can pause and replay without embarrassment, and strangers all over the world watch it too. In 2008, he founds Khan Academy, a free online school for everyone, then leaves his job to work on it full time.",
    },
    why: {
      fr: "Une aide entre cousins est devenue une école gratuite ouverte au monde entier.",
      ar: "مساعدة بين أبناء العم صارت مدرسة مجانية مفتوحة للعالم كله.",
      en: "Help between cousins became a free school open to the whole world.",
    },
    future2046: {
      fr: "En 2046, chaque enfant a un tuteur patient, dans sa langue, même sans connexion.",
      ar: "في عام 2046، لكل طفل معلّم صبور بلغته، حتى دون اتصال بالإنترنت.",
      en: "In 2046, every child has a patient tutor, in their own language, even offline.",
    },
    source: { label: "Khan Academy, « About »", url: "https://www.khanacademy.org/about" },
  },
  {
    id: "manuscrits-tombouctou",
    hall: "humanity",
    year: 2012,
    kind: "archive",
    title: { fr: "Les manuscrits sauvés de Tombouctou", ar: "مخطوطات تمبكتو المُنقَذة", en: "The rescued manuscripts of Timbuktu" },
    place: { fr: "Tombouctou et Bamako, Mali", ar: "تمبكتو وباماكو، مالي", en: "Timbuktu and Bamako, Mali" },
    text: {
      // TODO verify: the number of manuscripts (about 350,000) and the boats on the Niger.
      fr: "En 2012, des groupes armés prennent Tombouctou, où des familles gardent depuis des siècles des manuscrits de sciences, de droit et de poésie. Abdel Kader Haidara, bibliothécaire, organise avec des dizaines de volontaires une évacuation secrète. Cachés dans des malles, sous des fruits, en voiture puis en pirogue sur le fleuve Niger, environ 350 000 manuscrits rejoignent Bamako. En janvier 2013, des milliers de manuscrits sont brûlés, mais l'essentiel a déjà été sauvé.",
      ar: "في عام 2012 استولت جماعات مسلّحة على تمبكتو، حيث تحفظ عائلات منذ قرون مخطوطات في العلوم والفقه والشعر. فنظّم أمين المكتبة عبد القادر حيدرة، مع عشرات المتطوعين، عملية إجلاء سرّية. خُبّئت المخطوطات في صناديق وتحت الفاكهة، ونُقلت بالسيارات ثم بالقوارب على نهر النيجر، حتى وصل نحو 350 ألف مخطوطة إلى باماكو. وفي يناير 2013 أُحرقت آلاف المخطوطات، لكن معظمها كان قد أُنقذ.",
      en: "In 2012, armed groups take Timbuktu, where families have kept manuscripts of science, law and poetry for centuries. Abdel Kader Haidara, a librarian, organises a secret evacuation with dozens of volunteers. Hidden in trunks, under fruit, by car and then by boat on the Niger river, some 350,000 manuscripts reach Bamako. In January 2013, thousands of manuscripts are burned, but most had already been saved.",
    },
    why: {
      fr: "Des volontaires ont risqué leur vie pour qu'une mémoire de plusieurs siècles ne disparaisse pas.",
      ar: "خاطر متطوّعون بحياتهم كي لا تضيع ذاكرة عمرها قرون.",
      en: "Volunteers risked their lives so that centuries of memory would not disappear.",
    },
    future2046: {
      fr: "En 2046, les manuscrits, numérisés et traduits, sont revenus à Tombouctou, où on vient les lire du monde entier.",
      ar: "في عام 2046 عادت المخطوطات، مرقمنةً ومترجمة، إلى تمبكتو، ويأتي الناس من العالم كله لقراءتها.",
      en: "In 2046, the manuscripts, digitised and translated, are back in Timbuktu, where people come from all over the world to read them.",
    },
    source: { label: "Abdel Kader Haidara (Wikipédia)", url: "https://fr.wikipedia.org/wiki/Abdel_Kader_Haidara" },
  },
  {
    id: "be-my-eyes",
    hall: "humanity",
    year: 2015,
    kind: "archive",
    title: { fr: "Be My Eyes", ar: "كن عينيّ (Be My Eyes)", en: "Be My Eyes" },
    place: { fr: "Copenhague, Danemark", ar: "كوبنهاغن، الدنمارك", en: "Copenhagen, Denmark" },
    text: {
      // TODO verify: the number of volunteers who joined in the first day.
      fr: "Hans Jørgen Wiberg, artisan danois du meuble, perd peu à peu la vue. Il remarque que ses amis aveugles appellent souvent un proche en vidéo pour lire une date ou trouver un objet. Il imagine une application gratuite qui relie une personne aveugle ou malvoyante à un volontaire voyant, n'importe où, qui regarde à travers la caméra de son téléphone. Lancée en janvier 2015, elle réunit des dizaines de milliers de volontaires dès les premiers jours.",
      ar: "كان هانز يورغن فيبرغ، الحِرفي الدنماركي في صناعة الأثاث، يفقد بصره شيئًا فشيئًا. لاحظ أن أصدقاءه المكفوفين يتصلون كثيرًا بقريب عبر الفيديو ليقرأ لهم تاريخًا أو يجد لهم شيئًا. فتخيّل تطبيقًا مجانيًا يربط شخصًا كفيفًا أو ضعيف البصر بمتطوّع مبصر، في أي مكان، يرى عبر كاميرا هاتفه. أُطلق التطبيق في يناير 2015، فانضمّ إليه عشرات الآلاف من المتطوعين منذ أيامه الأولى.",
      en: "Hans Jørgen Wiberg, a Danish furniture craftsman, is slowly losing his sight. He notices that his blind friends often video-call a relative to read a date or find an object. He imagines a free app that connects a blind or low-vision person with a sighted volunteer, anywhere, who looks through their phone's camera. Launched in January 2015, it brings together tens of thousands of volunteers in its first days.",
    },
    why: {
      fr: "Quelques minutes de bonne volonté rendent la vie quotidienne plus libre pour des millions de personnes.",
      ar: "دقائق قليلة من حسن النية تجعل الحياة اليومية أكثر حرية لملايين الأشخاص.",
      en: "A few minutes of goodwill make daily life freer for millions of people.",
    },
    future2046: {
      fr: "En 2046, chaque ville est décrite en audio, rue par rue, par ses habitants : on s'y déplace seul, sans voir.",
      ar: "في عام 2046 يصف السكان كل مدينة صوتيًا، شارعًا شارعًا، فيتنقّل فيها المرء وحده دون أن يرى.",
      en: "In 2046, every city is described in audio, street by street, by its residents: people get around alone, without seeing.",
    },
    source: { label: "Be My Eyes, « About us »", url: "https://www.bemyeyes.com/about" },
  },
  {
    id: "archive-des-voix",
    hall: "humanity",
    year: 2031,
    kind: "futur",
    title: { fr: "L'archive des voix", ar: "أرشيف الأصوات", en: "The archive of voices" },
    place: { fr: "Pacifique Sud, des Fidji au Vanuatu", ar: "جنوب المحيط الهادئ، من فيجي إلى فانواتو", en: "South Pacific, from Fiji to Vanuatu" },
    text: {
      fr: "La montée des eaux oblige des îles entières à partir, et avec les habitants, des langues risquent de disparaître. Des anciennes et des lycéennes du Pacifique décident de ne pas attendre les linguistes : avec de simples téléphones, elles enregistrent chants, recettes, noms des poissons et des étoiles. Leur méthode, libre et simple, est reprise par des milliers de communautés. En 2046, plus de 4 000 langues ont chacune leur archive, tenue par ceux qui les parlent.",
      ar: "أجبر ارتفاع مياه البحر جزرًا بأكملها على الرحيل، ومع سكانها كادت لغات تختفي. فقرّرت مسنّات وتلميذات من المحيط الهادئ ألّا ينتظرن علماء اللغة: بهواتف بسيطة سجّلن الأغاني والوصفات وأسماء الأسماك والنجوم. طريقتهن الحرة والبسيطة تبنّتها آلاف الجماعات. وفي عام 2046 صار لأكثر من 4000 لغة أرشيفها الخاص، يديره من يتكلّمونها.",
      en: "Rising seas force whole islands to leave, and with their people, languages risk disappearing. Elders and high-school girls from the Pacific decide not to wait for linguists: with simple phones, they record songs, recipes, the names of fish and of stars. Their free and simple method is taken up by thousands of communities. In 2046, more than 4,000 languages each have their own archive, kept by those who speak them.",
    },
    why: {
      fr: "Quand une terre disparaît, sa langue peut rester vivante.",
      ar: "حين تختفي أرضٌ، يمكن أن تبقى لغتها حيّة.",
      en: "When a land disappears, its language can stay alive.",
    },
  },
  {
    id: "ecole-partout",
    hall: "humanity",
    year: 2037,
    kind: "futur",
    title: { fr: "L'école partout", ar: "المدرسة في كل مكان", en: "School everywhere" },
    place: { fr: "Camp de Kakuma, Kenya, puis le monde", ar: "مخيّم كاكوما، كينيا، ثم العالم", en: "Kakuma camp, Kenya, then the world" },
    text: {
      fr: "Dans les camps de déplacés, des enfants attendent parfois des années sans école. Des enseignants réfugiés et des étudiants en informatique construisent une école qui tient dans une boîte : un petit serveur solaire, des tablettes réparables et des cours écrits par les enseignants eux-mêmes, dans les langues des élèves. Elle fonctionne sans internet et suit l'élève s'il doit repartir. En 2046, aucun enfant déplacé ne reste plus d'un mois sans classe.",
      ar: "في مخيّمات النازحين ينتظر أطفال أحيانًا سنوات بلا مدرسة. فبنى معلّمون لاجئون وطلاب في الإعلام الآلي مدرسةً تتّسع في صندوق: خادم صغير يعمل بالطاقة الشمسية، وألواح رقمية قابلة للإصلاح، ودروس كتبها المعلّمون أنفسهم بلغات التلاميذ. تعمل دون إنترنت، وتتبع التلميذ إن اضطر إلى الرحيل من جديد. وفي عام 2046 لم يعد أي طفل نازح يبقى أكثر من شهر بلا قسم.",
      en: "In camps for displaced people, children sometimes wait years without school. Refugee teachers and computing students build a school that fits in a box: a small solar server, repairable tablets and lessons written by the teachers themselves, in the pupils' languages. It works without the internet and follows the pupil if they have to move on again. In 2046, no displaced child goes more than a month without a class.",
    },
    why: {
      fr: "Apprendre n'attend plus que la vie redevienne stable.",
      ar: "لم يعد التعلّم ينتظر أن تستقرّ الحياة.",
      en: "Learning no longer waits for life to become stable again.",
    },
  },
  {
    id: "assemblees-citoyennes",
    hall: "humanity",
    year: 2044,
    kind: "futur",
    title: { fr: "Les assemblées tirées au sort", ar: "المجالس المختارة بالقرعة", en: "Assemblies drawn by lot" },
    place: { fr: "Lyon, France, et des centaines de villes", ar: "ليون، فرنسا، ومئات المدن", en: "Lyon, France, and hundreds of cities" },
    text: {
      fr: "Après des années de canicules et de colère, beaucoup de citoyens ne croient plus qu'on les écoute. Des villes essaient une idée ancienne : tirer au sort des habitants de tous âges et de tous milieux pour décider ensemble de l'eau, des transports et de l'ombre dans les rues. Une IA traduit, résume les débats et vérifie les chiffres, mais ce sont les humains qui votent. En 2044, des centaines de villes décident ainsi, et la confiance revient.",
      ar: "بعد سنوات من موجات الحرّ والغضب، صار كثير من المواطنين لا يصدّقون أن أحدًا يسمعهم. فجرّبت مدن فكرة قديمة: أن تختار بالقرعة سكانًا من كل الأعمار والأوساط ليقرّروا معًا في شؤون الماء والنقل والظلّ في الشوارع. يترجم ذكاء اصطناعي النقاشات ويلخّصها ويتحقّق من الأرقام، لكن البشر هم من يصوّتون. وفي عام 2044 صارت مئات المدن تقرّر بهذه الطريقة، وعادت الثقة.",
      en: "After years of heatwaves and anger, many citizens no longer believe anyone listens to them. Cities try an old idea: drawing by lot residents of every age and background to decide together about water, transport and shade in the streets. An AI translates, sums up the debates and checks the figures, but humans cast the votes. In 2044, hundreds of cities decide this way, and trust returns.",
    },
    why: {
      fr: "Décider ensemble est redevenu l'affaire de tout le monde.",
      ar: "عاد القرار المشترك شأنًا للجميع.",
      en: "Deciding together became everyone's business again.",
    },
  },
];

/** The pieces of a hall, in year order. */
export function piecesByHall(hall: PieceHall): Piece[] {
  return pieces.filter((p) => p.hall === hall).sort((a, b) => a.year - b.year);
}

/** The era of a year (reference/DESIGN.md §2.3). */
export function eraOf(year: number): Era {
  if (year <= 2015) return "aube";
  if (year <= 2026) return "jour";
  if (year <= 2036) return "crepuscule";
  return "aurore";
}
