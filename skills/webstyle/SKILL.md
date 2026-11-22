---
name: webstyle
description: Design des sites et apps de Kerane (landing, SaaS, dashboard) avec shadcn/ui, ses polices Geist, DM Sans ou Outfit et ses icônes Phosphor ou Heroicons, en évitant tout look « AI slop ». Utiliser pour toute création ou refonte d'interface.
---

# webstyle : design de Kerane

Règle n°1 : **les questions d'abord**. Aucun design, aucun code d'interface avant d'avoir posé les questions du projet (section 1) et fait la recherche anti-slop (section 2).

L'identité est **hybride** :
- une **base commune** à tous les projets (polices autorisées, échelle de titres, shadcn/ui, icônes, sources de composants, règles anti-slop) ;
- une **identité propre à chaque projet** (police choisie parmi les trois, couleurs, ambiance, composants), décidée avec Kerane.

---

## 1. Questions au démarrage d'un projet

Ne poser que ce qui n'est pas déjà connu. Maximum 6 questions à la fois, courtes, avec des choix quand c'est possible.

1. **Le produit en une phrase** : il fait quoi, pour qui ?
2. **Le ressenti** : 3 mots que l'utilisateur doit ressentir (ex. rapide, rassurant, premium).
3. **La police** : Geist, DM Sans ou Outfit ? (proposer celle qui colle au ressenti, avec la raison en une ligne, mais **Kerane décide**)
4. **La couleur** : une marque ou un logo existe déjà ? Sinon, une couleur en tête ?
5. **Clair, sombre ou les deux ?**
6. **Références pour ce projet** : des sites ou apps dont l'ambiance colle (liens ou captures).
7. **Par où commencer** : quelle page ou section en premier (hero, pricing, dashboard…) ?
8. **Mouvement** : aucun, discret, ou très présent ?
9. **Contenus réels disponibles** : captures du produit, photos, chiffres, témoignages ? (le vrai contenu bat toujours l'illustration générique)

Ensuite : **résumer les réponses en 5 lignes et faire valider** avant de proposer quoi que ce soit.

---

## 2. Recherche anti-slop (à chaque projet)

Avant de designer, **faire une recherche web** sur ce qui est actuellement considéré comme du « AI slop » ou du « vibe-coded design » (articles, fils de designers, listes d'anti-patterns récents). Les tendances bougent : la liste ci-dessous est une base, pas une limite.

Écrire en 5 à 10 lignes les signes de slop trouvés, puis **faire l'inverse**.

**Base connue à éviter** :
- dégradés violet/indigo, fonds « aurora », glow et néons ;
- dark mode avec effets lumineux par réflexe ;
- glassmorphism partout ;
- bento grid générique copiée-collée (bento oui, mais construit pour le contenu du projet, voir section 6) ;
- cartes qui changent toutes de couleur sans logique, pastilles de statut partout ;
- badge « ✨ New » au-dessus du titre, flèches → sur chaque bouton ;
- grilles de 3 cartes icône + titre + texte identiques ;
- emojis à la place des icônes ;
- easing rebond ou élastique ;
- l'autre template « sûr » : fond crème + serif éditorial en pilote automatique ;
- textes creux (« Boostez votre productivité », « La solution tout-en-un ») ;
- tout centré, tout de la même taille, aucune hiérarchie.

---

## 3. Typographie (base commune)

**Une seule police par projet**, choisie parmi trois. Aucune autre police. Rien de gras ni de fantaisie.

| Police | Quand |
|--------|-------|
| **Geist** | tech, outils dev, SaaS précis |
| **DM Sans** | produits grand public, chaleureux et lisibles (taille optique : auto) |
| **Outfit** | marques plus rondes et affirmées |

Échelle des titres, identique pour les trois polices, **italique 0**, **graisse 400** :

| Niveau | Taille | Graisse |
|--------|--------|---------|
| Titre 1 | 28 px | 400 |
| Titre 2 | 22 px | 400 |
| Titre 3 | 18 px | 400 |

- **Jamais de `font-bold`, `font-semibold`, `font-extrabold`, `font-black`.** La hiérarchie vient de la taille, de l'espace et de la couleur, pas de la graisse.
- Pas d'italique décoratif.
- Chargement via `@fontsource-variable/geist`, `@fontsource-variable/dm-sans` ou `@fontsource-variable/outfit` (ou le paquet officiel `geist`), déclarée dans `@theme` (Tailwind v4) :

```css
@theme {
  --font-sans: "Geist Variable", system-ui, sans-serif; /* ou DM Sans Variable, Outfit Variable */
  --text-h1: 28px;
  --text-h2: 22px;
  --text-h3: 18px;
}
h1 { font-size: var(--text-h1); font-weight: 400; }
h2 { font-size: var(--text-h2); font-weight: 400; }
h3 { font-size: var(--text-h3); font-weight: 400; }
```

Texte courant (validé par Kerane) :

| Niveau | Taille | Graisse |
|--------|--------|---------|
| Texte | 16 px | 400 |
| Petit texte | 14 px | 400 |

Interligne : 1,2 pour les titres, 1,5 pour le texte.

---

## 4. Composants (base commune)

**shadcn/ui toujours.** Les composants viennent de ces sources, choisies **selon le projet** :

| Source | Pour quoi |
|--------|-----------|
| https://ui.shadcn.com/docs/components | base de tout projet |
| https://www.shadcn.io/blocks | blocs complets, **choisis par catégorie** (hero, pricing, features…) |
| https://reui.io/components | composants d'application avancés |
| https://uselayouts.com/docs/components/ | mises en page |
| https://lightswind.com/components | composants animés |
| https://magicui.design/docs/components | effets et animations marketing |
| https://smoothui.dev/docs/components | micro-interactions fluides |
| https://shadcnstudio.com/illustrations | illustrations |

- Cette liste est un point de départ : **pour chaque projet, chercher aussi** d'autres sources récentes compatibles shadcn qui collent mieux au besoin, et les proposer à Kerane.
- Installer via le CLI shadcn quand la source le propose (`pnpm dlx shadcn@latest add <url>`).
- **Tout composant récupéré est retravaillé** : polices, échelle, couleurs, arrondis et icônes du projet. Jamais laissé dans son style d'origine.
- Ne prendre que ce dont le projet a besoin. Pas d'effet Magic UI « parce que c'est joli ».

---

## 5. Icônes (base commune)

- **Phosphor Icons** (`@phosphor-icons/react`) par défaut, ou **Heroicons** (`@heroicons/react`) selon le projet.
- **Jamais `lucide-react`.** Ça fait IA.
- Dans `components.json` : `"iconLibrary": "phosphor"` pour que le CLI shadcn génère directement les bons imports (vérifier la valeur exacte dans la doc shadcn).
- Tout composant copié depuis une autre source : **remplacer chaque import `lucide-react`** par l'équivalent Phosphor ou Heroicons, puis désinstaller `lucide-react`.
- Une seule librairie par projet, une seule graisse d'icône (ex. Phosphor `regular`), taille cohérente.

---

## 6. Mise en page et détails

- **Bento grid version pro** (ce que veut Kerane) : chaque case est construite avec de **vrais éléments d'interface**, codés et vivants (vrais composants shadcn, vrais boutons, vraies listes, mini-graphiques, champs, notifications, extraits du produit), pas des images collées ni des cases icône + texte. Le résultat doit être beau **parce que** les éléments sont réels. Tailles de cases décidées par l'importance du contenu, alignements parfaits, une seule valeur d'arrondi et d'espacement dans toute la grille. À éviter : la bento générique « slop » (cases identiques avec une icône, un titre, deux lignes de texte, un dégradé).
- **Montrer le produit** plutôt que l'illustrer : vraies captures, maquettes d'interface, extraits de code, étapes numérotées concrètes (esprit lumail.io).
- **Arrondis** : une seule valeur de base par projet (`--radius`), déclinée de façon cohérente (boutons, champs, cartes).
- **Ombres** : rares et douces, ou aucune. Pas d'ombres colorées, pas de glow.
- **Boutons** : un style principal, un secondaire, un discret. Pas de dégradé.
- **Couleur** : neutres + un accent du projet, utilisé avec parcimonie. Contraste AA minimum.
- **Mouvement** : niveau choisi par Kerane (question 8). Easing doux (`ease-out`), pas de rebond. Toujours `prefers-reduced-motion`.
- **Espacement** : généreux et régulier (échelle de 4 px).
- **Mobile d'abord**, puis desktop. Cibles tactiles ≥ 44 px.
- **Textes** : concrets, sur le vrai produit, en français.

---

## Sécurité de l'interface

Skill `secu` (`references/attaques.md`) : jamais de `dangerouslySetInnerHTML` avec un contenu utilisateur, liens utilisateur en `https:` uniquement, aucun secret dans une variable `VITE_`, polices et images servies depuis des domaines prévus dans la CSP (`vercel.json`). Ajouter un domaine externe (police, image, script) = l'ajouter aussi à la CSP.

## 7. Méthode de travail

1. Questions (section 1), résumé validé.
2. Recherche anti-slop (section 2).
3. Proposer **2 ou 3 directions** courtes : police, couleur, ambiance, composants et sources envisagés. **Kerane choisit.**
4. Avancer **section par section**, en montrant chaque section avant de passer à la suivante.
5. Après chaque section : `node ${CLAUDE_SKILL_DIR}/scripts/check-design.mjs` à la racine du projet (police interdite, graisses, lucide-react, dégradés violets, rebonds).
6. Vérifier dans le navigateur, sur mobile en premier.

---

## 8. Références

**Choisie par Kerane** : https://lumail.io/

**Où chercher pour chaque projet** (l'agent y fait une recherche ciblée sur le domaine du projet et propose 3 à 5 références à Kerane) :
- https://www.awwwards.com/websites/saas/ et les Sites of the Day récents
- https://www.lapa.ninja/category/saas et https://www.lapa.ninja/category/bento-grid
- https://mobbin.com pour les écrans d'application

Les références servent d'inspiration pour le niveau de soin, jamais à copier une mise en page, un composant ou un texte.
