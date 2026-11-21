---
name: webstyle
description: Donner une direction visuelle à un site ou une app de Kerane (landing, portfolio, interface de SaaS) qui ne ressemble pas à un template ou à du design généré par IA.
---

# webstyle : direction design

S'applique quand on crée ou retravaille une interface (Tailwind v4, shadcn/ui). Objectif : une personnalité, pas le look « template SaaS généré par IA ».

## Ce qui trahit le look IA (à éviter par défaut)

- Dégradés violet/bleu, fonds « aurora », effets glow.
- Petits badges partout (« ✨ New »), pastille au-dessus du titre du hero.
- Flèches → automatiques sur chaque bouton.
- Grilles de 3 cartes icône + titre + texte identiques.
- Emojis en guise d'icônes.
- Textes creux (« Boostez votre productivité », « La solution tout-en-un »).
- Tout centré, tout de la même taille, aucune tension visuelle.

Un élément de cette liste reste permis s'il sert vraiment le projet : par choix, pas par réflexe.

## Ce qu'on cherche

- **Une idée visuelle forte par projet** (visuel signature qui raconte quelque chose).
- **Typographie expressive** : titres à grande échelle, contraste net titres/texte.
- **Un seul accent de couleur** sur une base sobre.
- **Mouvement avec intention** : hover lift, micro-animations d'entrée, marquees. Toujours `prefers-reduced-motion`.
- Mise en page asymétrique quand ça sert le propos, espaces généreux.
- Textes concrets : ce que fait le produit, pour qui, avec des exemples réels.

## Identité de Kerane (projets perso, sauf autre marque)

- Polices : **Syne** (titres), **Google Sans** (texte, interfaces). Ne pas les changer.
- Accent : **#2E5EFF**. Neutres : #f7f7f5, #111113, #5b5b60, #dcdcda.
- Formes très arrondies (rounded-3xl, rounded-[2rem]), ombres douces.

Pour un SaaS avec sa propre marque : définir palette et typo au démarrage, les poser en variables CSS (`@theme` Tailwind v4), puis s'y tenir.

## Interfaces de SaaS (zone connectée)

- Sobre et rapide : la personnalité va dans la landing, l'app doit être efficace.
- Composants shadcn **toujours restylés** aux tokens du projet, jamais laissés par défaut.
- États chargement (skeletons), vide (avec action claire), erreur (avec « Réessayer ») sur chaque écran.
- Tableaux : lisibles sur mobile (cartes empilées sous `md`).
- Pas de stats ou graphiques ajoutés d'office dans un dashboard admin.

## Méthode

1. Le projet, la cible et l'émotion voulue en une phrase.
2. Rien de fixé : proposer **2 ou 3 directions** courtes (palette, typo, visuel signature, niveau de mouvement). « Choisis le mieux » : trancher et justifier en une ligne.
3. Avancer **section par section** (hero d'abord).
4. **Mobile d'abord**, puis desktop.
5. Accessibilité : contrastes AA, focus visibles, cibles tactiles ≥ 44 px.
