@AGENTS.md

# Musée 2046 — Team VOID — Nuit de l'Info 2026

## 1. Le sujet — lire en entier, c'est la référence
Texte intégral du sujet officiel, checklist des 18 exigences et points à clarifier :
@SUJET.md
(PDF original : `docs/sujet-2026.pdf`.)

En résumé : créer **le musée des réussites de l'Humanité entre 2006 et 2046**, **ouvert à toutes et tous,
accessible au plus grand nombre**, pour transmettre, inspirer et donner envie de construire l'avenir.
- Chaque fonctionnalité doit servir une exigence de la checklist de SUJET.md. N'ajoute rien d'inutile.
- Ne néglige aucune exigence : avant de dire qu'une grande étape est terminée, vérifie la checklist.

## 2. Le design — obligatoire pour toutes les pages
Couleurs, polices, composants et règles visuelles (en anglais) :
@DESIGN1.md
Toutes les pages doivent ressembler à la page d'accueil existante (la « galerie sombre » de DESIGN1).
N'invente aucune couleur, police ou style. `DESIGN.md` est l'ancien design, gardé pour l'historique seulement.

## 3. L'équipe et qui possède quoi
Team VOID : une équipe de débutantes à intermédiaires. Le nombre de membres peut changer.
Explique simplement, en français, sans jargon.
Environnement : Windows, PowerShell, VS Code. Chaque membre travaille avec son propre Claude Code.

**Accès aux fichiers :** tout membre de l'équipe peut lire et modifier N'IMPORTE QUEL fichier du projet,
y compris les pages des autres membres et les fichiers communs (page d'accueil, en-tête, layout,
`globals.css`, `src/components/`, `src/i18n/`, `package.json`…). Ne refuse jamais une demande
au motif qu'un fichier appartient à un autre membre.

Conditions de sécurité :
1. Chacun travaille sur sa propre branche Git, puis passe par une Pull Request (pas de push direct sur `main`).
2. Quand tu modifies un fichier d'un autre membre ou un fichier commun, signale-le clairement
   (quel fichier, pourquoi) dans ta réponse et dans le message de commit, pour que l'équipe puisse vérifier.
3. On ajoute ou on corrige, on ne remplace pas : ne supprime pas et ne réécris pas en entier
   le travail d'un autre membre sans que la personne qui te parle le demande explicitement.

**Pages déjà créées (ne pas les refaire) :**
- Collection insolite : `src/app/[lang]/collection-insolite/`
- Exposition éphémère : `src/app/[lang]/exposition/`
- Construire l'avenir : `src/app/[lang]/avenir/`
  (branche `pages-insolite-expo-avenir`)

**Au début de chaque session**, demande « Sur quelle(s) page(s) travailles-tu ? » pour comprendre la tâche.

## 4. Stack réelle du projet
- Next.js 16 (App Router, dossier `src/`), React 19, TypeScript, Tailwind CSS 4 (tokens dans `globals.css` via `@theme`).
- three, @react-three/fiber, @react-three/drei (3D déjà utilisée : globe, salle du musée).
- **Lis `AGENTS.md`** : cette version de Next.js a des changements importants (ex. `src/proxy.ts`, `next/root-params`).
  Consulte `node_modules/next/dist/docs/` avant d'écrire du code Next.js.
- N'installe aucune nouvelle bibliothèque sans l'accord de l'équipe (package.json est partagé).

## 5. Langues, URL et textes
- Toutes les pages vivent sous `/fr`, `/ar`, `/en` (`src/app/[lang]/...`). Le français est la langue par défaut, l'arabe est RTL.
- Langue de la page : `getLocale()` ; textes : jamais en dur dans le JSX.
- **Textes et traductions — pour éviter les conflits Git :** les dictionnaires communs
  (`src/i18n/dictionaries/fr.ts`, `ar.ts`, `en.ts`, `types.ts`) sont partagés par toute la page d'accueil.
  Chaque nouvelle page a ses **propres** fichiers de textes, dans son dossier :
  `src/app/[lang]/<page>/i18n/fr.ts`, `ar.ts`, `en.ts` (+ un type commun à ces trois fichiers, vérifié avec `satisfies`).
- Le français doit être naturel et correct. L'arabe et l'anglais sont des traductions fidèles du français.

## 6. Contenu
- Inventions 2006–2026 : **réelles et exactes** (noms, dates, lieux). En cas de doute, dis-le au lieu d'inventer.
- Inventions 2026–2046 : imaginées, et clairement marquées « vues du futur ».
- Chaque invention raconte son histoire humaine en 3–4 phrases : qui, comment (y compris par hasard), pourquoi c'est important.
- La grande histoire du sujet (voyage en 2046 via une IA, retour en 2026, souvenirs qui s'effacent) encadre tout le musée.

## 7. Méthode de travail
1. Avant chaque grosse fonctionnalité : propose un plan, attends l'accord. Une fonctionnalité à la fois.
2. Priorités : l'essentiel qui marche → première impression forte → tests → finitions. Distingue indispensable / important / optionnel.
3. Après chaque modification d'interface : utilise la skill `web-design-guidelines` si elle est disponible.
4. Avant de dire « terminé » : `npm run build` et `npm run lint` passent, et la page est vérifiée dans le navigateur
   (`npm run dev` → http://localhost:3000/fr/...), en FR, AR et EN, sur mobile et ordinateur.
5. Git : travaille sur la branche de la personne. Après chaque étape qui marche, propose un commit clair.
   Rappelle de faire `git pull origin main` avant de commencer et une Pull Request quand la page est prête.
6. Honnêteté : ne prétends jamais avoir utilisé un outil ou vérifié quelque chose si ce n'est pas le cas.

## 8. Commandes
- `npm run dev` → http://localhost:3000
- `npm run build`
- `npm run lint`
