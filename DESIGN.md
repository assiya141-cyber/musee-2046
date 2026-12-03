# DESIGN.md — Système de design du Musée 2046 (ANCIEN)

> ⚠️ **Remplacé par `DESIGN1.md`.** Ce fichier est gardé pour l'historique : ne l'utilisez plus pour de nouvelles pages.

> Ce design a été créé par l'autrice de la page d'accueil. Il est la RÉFÉRENCE visuelle de tout le site.
> Toutes les nouvelles pages doivent ressembler à la même maison : mêmes couleurs, mêmes polices, mêmes composants.
> Source de vérité technique : `src/app/globals.css` (bloc `@theme` + les `@utility`). Ne jamais le modifier
> sans l'accord de l'autrice de la page d'accueil.

## 1. L'ambiance
Un musée la nuit : une cour bleu-vert sombre, une lumière dorée chaude, des textes ivoire.
Style éditorial et élégant : grande typographie à empattements, beaucoup d'espace, peu d'effets.
Image de référence : `Museum 2046.png` (racine du projet).

## 2. Couleurs (classes Tailwind générées par `@theme`)
Utiliser UNIQUEMENT ces couleurs. Aucune nouvelle couleur, aucun dégradé violet/bleu.

| Rôle | Token | Valeur | Classe exemple |
|---|---|---|---|
| Fond le plus sombre | `abyss` | #050e10 | `bg-abyss` |
| Fond principal | `night` | #0a1a1d | `bg-night` |
| Surface bleu-vert | `teal` | #12292b | `bg-teal` |
| Surface bleu-vert claire | `teal-soft` | #1d3b3d | `bg-teal-soft` |
| Texte secondaire froid | `mist` | #9fbcbb | `text-mist` |
| Or clair | `gold-light` | #f0d3a0 | `text-gold-light` |
| Or principal | `gold` | #c99a5b | `border-gold` |
| Bronze | `bronze` | #8a5a30 | `text-bronze` |
| Fond « espace 2046 » | `space` | #060b17 | `bg-space` |
| Lumière glacée | `ice` | #d7e6f2 | `text-ice` |
| Texte principal | `ivory` | #f4ede1 | `text-ivory` |
| Texte ivoire atténué | `ivory-dim` | #d9cfbe | `text-ivory-dim` |
| Texte secondaire (contraste vérifié 4.5:1) | `muted` | #b9c1bd | `text-muted` |

Texte sur fond sombre : `text-ivory` (principal) ou `text-muted` (secondaire). Jamais de gris plus foncé.

## 3. Typographie (utilitaires de `globals.css`)
Une seule famille latine : **Cormorant Garamond** (serif). Arabe : Noto Naskh Arabic (texte) et Amiri (titres) — automatique.

| Usage | Classe |
|---|---|
| Petit sur-titre en capitales espacées (« EXPLORER • DÉCOUVRIR ») | `type-eyebrow` |
| Très grand titre (héros) | `type-hero` |
| Titre de section | `type-section` |
| Titre de salle / de page intérieure | `type-hall-title` |
| Phrase d'accroche | `type-tagline` |
| Paragraphe d'introduction | `type-lead` |
| Texte courant | `type-body` |
| Petit texte, légendes | `type-small` |
| Titre de carte | `type-card-title` |
| Boutons et interface | `type-ui` |
| Texte doré métallique | `text-gold` |
| Texte ivoire brillant | `text-ivory-sheen` |

Ne pas créer d'autres tailles de texte : choisir dans cette liste.

## 4. Composants et surfaces à réutiliser
| Besoin | Classe ou composant |
|---|---|
| Conteneur de page (marges latérales) | `wrap` |
| Bouton principal doré | `btn-gold` (+ `btn-gold-lg` pour le grand) |
| Lien de navigation | `nav-link` |
| Panneau en verre sombre | `glass-panel` |
| Carte en verre fumé (avec survol) | `glass-card` |
| Halo doré derrière une illustration | `card-niche` / `card-niche-strong` |
| Ligne dorée sous un en-tête | `header-rule` |
| Icônes (flèche, temple, menu…) | `src/components/icons.tsx` |
| En-tête du site | `src/components/site-header.tsx` (appartient à l'autrice de la page d'accueil) |

Avant de créer un nouveau composant, vérifier s'il existe déjà dans `src/components/`.

## 5. Règles obligatoires
1. **Trois langues** : FR (par défaut), AR (de droite à gauche), EN. Tout texte visible passe par un dictionnaire, jamais en dur dans le JSX.
2. **Arabe / RTL** : utiliser uniquement les propriétés logiques (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`), jamais `ml-`, `mr-`, `left-`, `right-`. Les flèches se retournent avec `rtl:-scale-x-100`. Pas de capitales ni d'espacement des lettres en arabe (les utilitaires `type-*` le gèrent déjà).
3. **Accessibilité** : chaque page a `<main id="contenu">` (cible du lien d'évitement), une hiérarchie de titres correcte (un seul `h1`), des textes alternatifs, le focus visible (déjà global), et respecte `prefers-reduced-motion`.
4. **Une scène 3D n'est jamais seule** : elle a toujours une alternative en texte et en liens pour le clavier et les lecteurs d'écran.
5. **Images** : formats légers (`.webp` / `.avif`), avec `next/image`, et un `alt` qui décrit l'image (vide seulement si purement décorative).
6. **Pas de nouvel effet visuel** (lueurs, ombres, flous, animations) sans raison. Le style est sobre et éditorial.

## 6. Squelette d'une nouvelle page
Chaque nouvelle page suit le même modèle que les pages existantes :
- dossier `src/app/[lang]/<nom-de-la-page>/page.tsx` ;
- `generateMetadata()` avec titre, description, et `alternates` pour fr/ar/en (voir `src/app/[lang]/collections/page.tsx`) ;
- l'en-tête du site en haut, puis `<main id="contenu">` ;
- fond `bg-night` (ou `bg-space` pour une ambiance « 2046 »), texte `text-ivory`, contenu dans `wrap` ;
- textes dans le dictionnaire de la page (voir CLAUDE.md, section « Textes et traductions »).
