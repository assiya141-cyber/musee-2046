# Rotonde « Explorer le musée » : nouvelle direction artistique

Date : 4 décembre 2026, nuit de l'Info. Page : `/[lang]/collections` (la rotonde où l'on choisit sa salle).

## Pourquoi

L'équipe veut gagner : le musée doit paraître haut de gamme et rapide. La rotonde est la page qui fait le
plus « bas de gamme ». Elle ne ressemble pas à l'accueil (la galerie noire de DESIGN1.md) et, sur
téléphone, on s'en sert mal.

## Ce qu'on a constaté (captures du 4 décembre, cache du serveur vidé)

- Architecture champagne et or très brillante, ville pixelisée sur la coupole, images générées dans les
  vitrines : un look « casino / jeu vidéo », loin de l'accueil noir et bronze.
- La bulle de NOVA cache les salles 5 et 6 sur ordinateur, et presque tout l'écran sur téléphone.
- Les noms des salles sont penchés et petits ; la 6ᵉ salle est coupée au bord.
- Le bas de l'écran est encombré : l'anneau « 2046 » au sol, l'aide « faites glisser », le mot
  « Aujourd'hui » qui chevauche la frise, et les noms d'époques coupés en bas.
- Sur téléphone : seulement 2 salles visibles, boutons sur deux lignes, frise collée aux boutons.

## Objectifs

1. La rotonde appartient visiblement au même musée que l'accueil : fond noir, lumière bronze sur les
   objets, textes porcelaine, verre seulement pour ce qui flotte, orange seulement pour le futur.
2. Chaque salle se lit d'un coup d'œil, sur ordinateur comme sur téléphone.
3. Rien ne se chevauche.
4. La page est aussi rapide qu'aujourd'hui, ou plus.

## Non-objectifs (pour ce chantier)

- Pas de nouvelle scène, pas de changement de forme de la rotonde.
- La visite guidée, le voyage depuis l'accueil, le retour depuis une salle et la fin (pluie d'or)
  fonctionnent exactement comme avant.
- Les salles (`/collections/ia`…), la page 404 et les autres pages : chantiers suivants, un à la fois.

## Anti-objectifs (échec, même si « ça marche »)

- Casser la visite guidée, le clavier, l'arabe (de droite à gauche) ou le mode « moins d'animations ».
- Ajouter une bibliothèque, une couleur hors DESIGN1, ou alourdir la page.
- Remplacer le code d'Oum et d'Omar au lieu de le modifier : on change l'apparence, on garde leur travail.

## Approches envisagées

| Approche | Ce qu'elle apporte | Ce qu'elle coûte |
|---|---|---|
| **A. Nouvelle direction artistique sur la scène existante** (choisie) | Gros changement visible, toute la mécanique est gardée | Il faut régler beaucoup de matières et de lumières à l'œil |
| B. Nouvelle scène 3D (un objet lumineux par salle, sur un socle) | La plus spectaculaire | Il faudrait refaire la visite guidée et les transitions : trop risqué avant 8 h |
| C. Page en 2D, sans 3D | La plus sûre et la plus légère | Perd l'effet « waouh » de la 3D |

Choix de l'équipe : **A**.

## Ce qui change

### La scène 3D

- **Matières** : le métal champagne devient un bronze sombre ; murs et sol presque noirs ; les lignes
  lumineuses passent d'un or vif à un bronze doux (DESIGN1 §2.4 : le bronze est la lumière qui tombe sur
  les objets).
- **Lumière** : une lumière chaude venue d'un côté, moins de lumière de remplissage.
- **Ciel** : on garde le ciel qui change avec l'année (aube, jour, crise, aurore : c'est l'histoire du
  sujet), mais plus calme. La ville devient des silhouettes sombres avec moins de fenêtres allumées, et
  l'aurore est plus douce.
- **Vitrines** : les images générées sont retirées. Au fond de chaque vitrine, on place l'emblème de la
  salle, le même dessin au trait que sur l'accueil (`hall-visuals.tsx`), éclairé en bronze. Les objets
  3D déjà présents (hélice, ampoule, livre…) restent devant.
- **Sol** : le reflet est gardé ; les anneaux dorés deviennent un filet bronze discret.

### Ce qui flotte au-dessus de la scène (HTML)

- **Noms des salles** : droits (plus penchés), en porcelaine, police Inter, sur un voile sombre. Ce
  sont toujours de vrais liens, utilisables au clavier et lus par les lecteurs d'écran.
- **NOVA** : la bulle de bienvenue ne cache plus aucune salle. Elle est plus petite, posée en bas sur le
  côté, et se ferme au premier geste du visiteur. Sur téléphone, elle ne s'ouvre pas toute seule : on
  voit seulement le petit robot.
- **Bas de l'écran** : l'anneau « 2046 » au sol disparaît (la frise montre déjà l'année). L'aide
  « faites glisser » ne gêne plus, les noms d'époques ne sont plus coupés, et « Aujourd'hui » ne
  chevauche plus la frise.
- **Téléphone** : une bande horizontale des six salles (emblème et nom) au-dessus de la frise. Les
  boutons du bas deviennent des boutons ronds à icône, avec leur nom pour les lecteurs d'écran.

## Contraintes

- Next.js 16, React 19, three et React Three Fiber déjà installés : aucune nouvelle bibliothèque.
- Couleurs et polices : uniquement celles de DESIGN1 (tokens de `src/app/globals.css`).
- FR, AR et EN, de droite à gauche en arabe, clavier, lecteurs d'écran, `prefers-reduced-motion`.
- Les fichiers d'Oum et d'Omar qui changent sont listés dans le message de commit et dans la Pull Request.
- Travail sur une branche à part (`rotonde-galerie-noire`), partie de `main`.

## C'est réussi quand…

- Les captures avant/après (ordinateur et téléphone, en FR, AR et EN) montrent la même famille visuelle
  que l'accueil, avec les 6 noms lisibles et aucun chevauchement.
- La visite guidée, le voyage, le retour depuis une salle et la fin fonctionnent comme avant.
- `npm run build` et `npm run lint` passent.

## Laissé à la personne qui construit

- Les valeurs exactes des matières et des lumières (réglées à l'écran, captures à l'appui).
- La façon technique de dessiner les emblèmes dans la 3D (sans nouvelle bibliothèque).
