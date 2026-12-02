# Règles de recherche — pages des salles (`src/app/[lang]/salles/`)

Ces règles s'appliquent à **toutes les salles** du musée, en plus du CLAUDE.md racine.

## 1. Toujours faire une vraie recherche web avant d'écrire
Avant d'écrire ou de modifier un contenu (œuvre, chiffre, date, nom), faire une vraie recherche web.
N'utiliser que des sources fiables et connues :
- **Publications scientifiques** : Nature, Science, The Lancet…
- **Organismes officiels** : OMS, NASA, ESA, ONU, AIE, GIEC, OCDE…
- **Rapports reconnus** : Stanford AI Index, Forum économique mondial, Our World in Data, MIT Technology Review…
- **Sites officiels** des entreprises ou des prix Nobel.
- **Grands médias reconnus.**

## 2. Ne jamais inventer
Ne jamais inventer une source, un chiffre ou une citation.
Chaque lien doit avoir été **réellement ouvert et vérifié** : la page s'est chargée, et elle contient bien le fait cité.

## 3. Séparer les faits et les prévisions
- **Faits (2006–2026)** : badge « Histoire réelle ».
- **Prévisions (2026–2046)** : badge « Souvenir du futur ». Toujours dire qui fait la prévision (« selon la NASA… », « selon des chercheurs du MIT… »).
- Éviter les affirmations exagérées. Si une prévision est très incertaine ou controversée, le dire.

## 4. Reformuler
Reformuler avec ses propres mots. Ne jamais copier un texte.

## 5. Sources visibles
- Chaque œuvre a un lien « Source ».
- Chaque salle a une section « Sources » en bas de la page.

## 6. Si ce n'est pas vérifiable : ne pas l'utiliser
Si une information ne peut pas être vérifiée, ne pas l'utiliser et **le signaler à la personne** (quelle information, et pourquoi).

## Comment appliquer ces règles en pratique
- **Modèle à suivre** : la salle IA (`_ia/`). Les données de chaque œuvre, avec le nom de la source et son lien, sont dans `_ia/data.ts`. Les textes en FR, AR et EN sont dans `_ia/i18n/`.
- **Page bloquée :** certains sites refusent la lecture automatique (erreur 403, cookies, délai dépassé). Dans ce cas, chercher une autre source fiable qui donne le même fait, et le dire. Ne jamais citer une page qu'on n'a pas pu ouvrir.
- **Source intéressée :** si la source est l'entreprise elle-même (communiqué de presse), le préciser dans le texte.
- **Date de consultation :** indiquer la date où les sources ont été consultées dans la section « Sources ».
