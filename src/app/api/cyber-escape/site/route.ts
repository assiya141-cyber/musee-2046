import type { NextRequest } from "next/server";

import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

/*
 * The practice internet of lock 1 (Cyber Escape Challenge). Three FAKE hosts:
 * - musee2046.local: a copy of the museum's site, with classic mistakes left
 *   in on purpose (a chatty comment, a robots.txt that points at the secret
 *   folder, an open folder listing, a forgotten .bak file);
 * - certificats.local: a public certificate log, like the real crt.sh
 *   (Certificate Transparency): every HTTPS certificate is published there;
 * - recette.musee2046.local: the "hidden" test copy of the site, whose name
 *   only shows up in that log. The key is there.
 *
 * Safe by construction: pages come from the fixed lists below, never from the
 * disk or the network; the answer is JSON that the game shows as plain text;
 * nothing here touches the real museum or any real domain.
 */

type Page = { status: number; type: string; body: string; links?: string[] };
type Site = (lang: Locale, query: URLSearchParams) => Record<string, Page>;

const STATUS_TEXT: Record<number, string> = { 200: "OK", 400: "Bad Request", 403: "Forbidden", 404: "Not Found" };
const HTML = "text/html; charset=utf-8";
const TEXT = "text/plain; charset=utf-8";

const T = {
  fr: {
    title: "Musée 2046 · Accueil",
    tagline: "Les réussites de l’Humanité, de 2006 à 2046.",
    collections: "Collections",
    visit: "Visite guidée",
    comment:
      "Note pour l’équipe : la réserve n’apparaît dans aucun menu\n       et elle est cachée aux robots. Personne ne lit le robots.txt, pas vrai ?",
    hallsTitle: "Musée 2046 · Collections",
    halls: ["Intelligence artificielle", "Espace", "Médecine", "Environnement", "Inventions du futur", "Humanité"],
    visitBody: "La visite guidée part du hall d’entrée toutes les heures.",
    indexOf: "Index de",
    forbidden: "403 Interdit\n\nLe coffre est verrouillé. Trois verrous, trois clés.",
    note:
      "Si vous lisez ceci, vous êtes plus malin que les robots.\nMais la clé de secours n’est plus ici : je l’ai rangée sur le site de recette du musée,\ndont l’adresse n’est écrite nulle part.\n\nEnfin… nulle part, sauf dans son certificat.\n\n— L’Effaceur",
    oldKey: "# Ancienne clé de secours du verrou 1 : RÉVOQUÉE.\n# La nouvelle est sur le site de recette.\n",
    recetteTitle: "Musée 2046 · Recette (ne pas publier)",
    recetteBody: "Version de test du site. Accès réservé à l’équipe.",
    recetteTodo: "À FAIRE : protéger ce site par un mot de passe avant l’ouverture.",
    keyComment: "# Clé de secours du verrou 1. NE PAS PUBLIER !",
    ctTitle: "Journal public des certificats (Certificate Transparency)",
    ctHelp: "Chaque certificat HTTPS délivré dans le monde est inscrit ici, pour que tout le monde puisse le vérifier.\n\nPour chercher un domaine : certificats.local/?q=nom-du-domaine",
    ctSearch: "Recherche",
    ctFound: "{n} certificats",
    ctNone: "Aucun certificat trouvé pour « {q} ».",
    ctCols: ["Enregistré", "Expire", "Noms couverts", "Autorité"],
    noHost: "Aucun serveur ne répond à « {host} ».\n\nVérifiez l’adresse.",
    notFound: "404 Introuvable\n\nRien à cette adresse.",
    badRequest: "400 Requête refusée\n\nRemonter les dossiers avec « .. » ? Bien essayé. Ce serveur ne sert que sa propre liste de pages.",
  },
  en: {
    title: "Museum 2046 · Home",
    tagline: "Humanity's achievements, from 2006 to 2046.",
    collections: "Collections",
    visit: "Guided tour",
    comment: "Note for the team: the storeroom is in no menu\n       and it is hidden from robots. Nobody reads robots.txt, right?",
    hallsTitle: "Museum 2046 · Collections",
    halls: ["Artificial intelligence", "Space", "Medicine", "Environment", "Future inventions", "Humanity"],
    visitBody: "The guided tour leaves from the entrance hall every hour.",
    indexOf: "Index of",
    forbidden: "403 Forbidden\n\nThe vault is locked. Three locks, three keys.",
    note:
      "If you are reading this, you are smarter than the robots.\nBut the spare key is not here any more: I put it on the museum's test site,\nwhose address is written nowhere.\n\nWell… nowhere, except in its certificate.\n\n— The Eraser",
    oldKey: "# Old spare key for lock 1: REVOKED.\n# The new one is on the test site.\n",
    recetteTitle: "Museum 2046 · Test site (do not publish)",
    recetteBody: "Test version of the site. Team access only.",
    recetteTodo: "TO DO: protect this site with a password before opening.",
    keyComment: "# Spare key for lock 1. DO NOT PUBLISH!",
    ctTitle: "Public certificate log (Certificate Transparency)",
    ctHelp: "Every HTTPS certificate issued in the world is recorded here, so that anyone can check it.\n\nTo search for a domain: certificats.local/?q=domain-name",
    ctSearch: "Search",
    ctFound: "{n} certificates",
    ctNone: "No certificate found for “{q}”.",
    ctCols: ["Logged", "Expires", "Names covered", "Authority"],
    noHost: "No server answers at “{host}”.\n\nCheck the address.",
    notFound: "404 Not Found\n\nNothing at this address.",
    badRequest: "400 Bad Request\n\nClimbing up the folders with “..”? Nice try. This server only serves its own list of pages.",
  },
  ar: {
    title: "متحف 2046 · الرئيسية",
    tagline: "إنجازات البشرية من 2006 إلى 2046.",
    collections: "المجموعات",
    visit: "الجولة المرشدة",
    comment: "ملاحظة للفريق: المخزن لا يظهر في أي قائمة\n       وهو مخفي عن الروبوتات. لا أحد يقرأ robots.txt، أليس كذلك؟",
    hallsTitle: "متحف 2046 · المجموعات",
    halls: ["الذكاء الاصطناعي", "الفضاء", "الطب", "البيئة", "اختراعات المستقبل", "الإنسانية"],
    visitBody: "تنطلق الجولة المرشدة من بهو المدخل كل ساعة.",
    indexOf: "فهرس",
    forbidden: "403 ممنوع\n\nالخزنة مقفلة. ثلاثة أقفال، وثلاثة مفاتيح.",
    note:
      "إن كنتم تقرؤون هذا فأنتم أذكى من الروبوتات.\nلكن المفتاح الاحتياطي لم يعد هنا: وضعته في موقع الاختبار الخاص بالمتحف،\nوعنوانه غير مكتوب في أي مكان.\n\nحسنًا… في أي مكان، إلا في شهادته.\n\n— الماحي",
    oldKey: "# المفتاح الاحتياطي القديم للقفل 1: أُلغي.\n# الجديد في موقع الاختبار.\n",
    recetteTitle: "متحف 2046 · موقع الاختبار (لا يُنشر)",
    recetteBody: "نسخة تجريبية من الموقع. الدخول للفريق فقط.",
    recetteTodo: "للإنجاز: حماية هذا الموقع بكلمة مرور قبل الافتتاح.",
    keyComment: "# مفتاح احتياطي للقفل 1. لا تنشره!",
    ctTitle: "السجل العام للشهادات (Certificate Transparency)",
    ctHelp: "كل شهادة HTTPS تصدر في العالم تُسجَّل هنا، كي يستطيع الجميع التحقق منها.\n\nللبحث عن نطاق: certificats.local/?q=اسم-النطاق",
    ctSearch: "البحث",
    ctFound: "{n} شهادات",
    ctNone: "لا توجد شهادة لـ«{q}».",
    ctCols: ["سُجّلت", "تنتهي", "الأسماء المشمولة", "الجهة المُصدِرة"],
    noHost: "لا يوجد خادم يجيب عند «{host}».\n\nتحققوا من العنوان.",
    notFound: "404 غير موجود\n\nلا شيء في هذا العنوان.",
    badRequest: "400 طلب مرفوض\n\nالصعود في المجلدات بـ«..»؟ محاولة جيدة. هذا الخادم لا يقدّم إلا قائمة صفحاته.",
  },
} satisfies Record<Locale, unknown>;

const html = (lang: Locale, title: string, inner: string, head = "") =>
  `<!doctype html>\n<html lang="${lang}">\n<head>\n  <meta charset="utf-8">\n  <title>${title}</title>${head}\n</head>\n<body>\n${inner}\n</body>\n</html>\n`;

/** musee2046.local: the public copy of the museum's site. */
const museum: Site = (lang) => {
  const t = T[lang];
  return {
    "/": {
      status: 200,
      type: HTML,
      body: html(
        lang,
        t.title,
        `  <h1>${t.title}</h1>\n  <p>${t.tagline}</p>\n  <nav>\n    <a href="/collections">${t.collections}</a>\n    <a href="/visite">${t.visit}</a>\n  </nav>\n\n  <!-- ${t.comment} -->`,
      ),
      links: ["/collections", "/visite"],
    },
    "/collections": {
      status: 200,
      type: HTML,
      body: html(lang, t.hallsTitle, `  <h1>${t.hallsTitle}</h1>\n  <ul>\n${t.halls.map((h) => `    <li>${h}</li>`).join("\n")}\n  </ul>`),
      links: ["/"],
    },
    "/visite": { status: 200, type: HTML, body: html(lang, t.visit, `  <h1>${t.visit}</h1>\n  <p>${t.visitBody}</p>`), links: ["/"] },
    "/robots.txt": { status: 200, type: TEXT, body: "User-agent: *\nDisallow: /reserve-2046/\nDisallow: /coffre/\n" },
    "/coffre/": { status: 403, type: TEXT, body: t.forbidden },
    "/reserve-2046/": {
      status: 200,
      type: TEXT,
      body: [
        `${t.indexOf} /reserve-2046/`,
        "",
        "../",
        "cle-secours.txt.bak        30-Nov-2026 18:02      96",
        "inventaire-2046.csv        03-Dec-2026 18:20     118",
        "note-effaceur.txt          04-Dec-2026 02:49     264",
      ].join("\n"),
      links: ["/", "/reserve-2046/cle-secours.txt.bak", "/reserve-2046/inventaire-2046.csv", "/reserve-2046/note-effaceur.txt"],
    },
    "/reserve-2046/note-effaceur.txt": { status: 200, type: TEXT, body: t.note },
    "/reserve-2046/inventaire-2046.csv": {
      status: 200,
      type: "text/csv; charset=utf-8",
      body: "id,salle,annee,etat\nsceau-verite,ia,2034,efface\nia-sobres,ia,2029,efface\nnuit-de-l-info-40,futur,2046,efface\n",
    },
    "/reserve-2046/cle-secours.txt.bak": { status: 200, type: "application/octet-stream", body: t.oldKey },
  };
};

/** recette.musee2046.local: the test copy nobody was supposed to find. */
const recette: Site = (lang) => {
  const t = T[lang];
  return {
    "/": {
      status: 200,
      type: HTML,
      body: html(
        lang,
        t.recetteTitle,
        `  <h1>${t.recetteTitle}</h1>\n  <p>${t.recetteBody}</p>\n  <!-- ${t.recetteTodo} -->\n  <a href="/cle-secours.txt">cle-secours.txt</a>`,
        `\n  <meta name="robots" content="noindex">`,
      ),
      links: ["/cle-secours.txt"],
    },
    "/cle-secours.txt": { status: 200, type: TEXT, body: `${t.keyComment}\nAMAN{hidden_is_not_protected}\n` },
  };
};

/** The certificates of musee2046.local, newest first (fiction). */
const CERTIFICATES = [
  ["2026-12-02", "2027-03-02", "recette.musee2046.local"],
  ["2026-11-28", "2027-02-26", "*.musee2046.local, musee2046.local"],
  ["2026-09-14", "2026-12-13", "musee2046.local, www.musee2046.local"],
  ["2026-06-16", "2026-09-14", "musee2046.local, www.musee2046.local"],
];

/** certificats.local: a public Certificate Transparency search, like crt.sh. */
const certificates: Site = (lang, query) => {
  const t = T[lang];
  const q = (query.get("q") ?? "").trim().toLowerCase().slice(0, 80);
  let body = `${t.ctTitle}\n\n${t.ctHelp}`;
  if (q) {
    const domain = q.replace(/^(%|\*)\./, "");
    const found = domain.length > 3 && "musee2046.local".includes(domain.replace(/^(www|recette)\./, "")) ? CERTIFICATES : [];
    const table = found.map(([logged, expires, names]) => `${logged}   ${expires}   ${names.padEnd(38)}  Let's Encrypt`);
    body = found.length
      ? [`${t.ctTitle}`, "", `${t.ctSearch} : ${q} · ${t.ctFound.replace("{n}", String(found.length))}`, "", `${t.ctCols[0].padEnd(10)}   ${t.ctCols[1].padEnd(10)}   ${t.ctCols[2].padEnd(38)}  ${t.ctCols[3]}`, ...table].join("\n")
      : `${t.ctTitle}\n\n${t.ctNone.replace("{q}", q)}`;
  }
  return { "/": { status: 200, type: TEXT, body } };
};

const HOSTS: Record<string, Site> = {
  "musee2046.local": museum,
  "www.musee2046.local": museum,
  "recette.musee2046.local": recette,
  "certificats.local": certificates,
};

/** "/Reserve-2046" → "/reserve-2046/": one spelling per page, folders end with "/". */
function canonical(path: string, known: Record<string, Page>): string {
  const p = path.toLowerCase().replace(/\/{2,}/g, "/");
  if (known[p]) return p;
  if (known[`${p}/`]) return `${p}/`;
  if (p.length > 1 && p.endsWith("/") && known[p.slice(0, -1)]) return p.slice(0, -1);
  return p;
}

const textPage = (status: number, body: string): Page => ({ status, type: TEXT, body });

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const langParam = params.get("lang");
  const lang: Locale = langParam && isLocale(langParam) ? langParam : defaultLocale;
  const t = T[lang];

  const host = (params.get("host") ?? "musee2046.local").trim().toLowerCase().slice(0, 80) || "musee2046.local";
  let raw = (params.get("path") ?? "/").trim() || "/";
  if (!raw.startsWith("/")) raw = `/${raw}`;

  let page: Page;
  let path = raw;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = "..";
  }

  const site = HOSTS[host];
  if (raw.length > 200 || decoded.includes("..") || decoded.includes("\\") || decoded.includes("\0")) {
    page = textPage(400, t.badRequest);
  } else if (!site) {
    page = textPage(404, t.noHost.replace("{host}", host));
  } else {
    // Keep the query (certificats.local/?q=…), drop any #fragment.
    const url = new URL(decoded.split("#")[0], "http://site.local");
    const pages = site(lang, url.searchParams);
    const key = canonical(url.pathname, pages);
    path = url.search ? `${key}${url.search}` : key;
    page = pages[key] ?? textPage(404, t.notFound);
  }

  return Response.json(
    { host, path, status: page.status, statusText: STATUS_TEXT[page.status], contentType: page.type, body: page.body, links: page.links ?? [] },
    {
      status: page.status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        // A classic leak, left on purpose: servers should not announce what they run.
        "X-Powered-By": "Musee2046-Training-Server/1.0",
      },
    },
  );
}
