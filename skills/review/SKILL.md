---
name: review
description: Relire du code de Kerane avant un commit, un merge ou une mise en prod (diff Git, fichiers modifiés, pull request) : sécurité, autorisation Convex, performance, types, interface, tests.
---

# review : relecture de code

## Étapes

1. **Périmètre** : dans chaque dépôt touché (`<nom>-backend`, `-frontend`, `-admin`), `git status` puis `git diff` (ou `git diff main...HEAD` pour une branche). Lire chaque fichier modifié **en entier**, pas seulement les lignes du diff.
2. **Automatique** : `pnpm check` dans chaque dépôt touché (typecheck, 200 lignes, sécurité, design pour frontend et admin, tests). Noter chaque échec.
3. **Manuel**, avec la grille ci-dessous.
4. **Rapport**, au format plus bas.
5. Si Kerane le demande : corriger, puis relancer `pnpm check`.

## Grille

**Sécurité et accès (bloquant)** : grille détaillée dans le skill `secu` (`references/acces.md`, `attaques.md`)
- Chaque fonction publique : `args` validés, garde d'accès (`requireUser`, `requireAccount` sur le **bon** `accountId`, celui de la ressource chargée, pas celui envoyé par le client).
- Fonctions de `convex/admin/` : `requireAdmin` ou `requireSuperAdmin`. Droits admin jamais basés sur un e-mail non vérifié.
- Aucun montant, rôle, plan ou `userId` de confiance venant du client.
- Rien de sensible renvoyé (références internes, données d'autres orgs, e-mails d'autres utilisateurs).
- Webhooks : secret vérifié, mutation interne idempotente.
- Aucun secret dans le code ni dans `VITE_*`.

**Justesse**
- Le code fait ce qui est demandé, cas limites compris (liste vide, double clic, réseau lent, utilisateur sans organisation).
- Statuts et transitions cohérents (pas de `pending` qui reste bloqué).
- Montants en entiers FCFA, dates en ms, fuseau `Africa/Libreville` à l'affichage.

**Performance**
- Index utilisés, pas de `.filter()` sur grande table, listes bornées ou paginées.
- Pas de requêtes en cascade inutiles côté interface.

**Interface**
- États chargement, vide, erreur. Mobile d'abord. Textes en français, clairs.
- Accessibilité : labels de formulaire, focus visible, contrastes.
- Respect du skill `webstyle` : une seule police parmi Geist, DM Sans, Outfit, titres 28/22/18 en 400, rien de gras, shadcn restylé, Phosphor ou Heroicons (jamais lucide-react), aucun signe d'AI slop.

**Maintenabilité**
- **Aucun fichier au-dessus de 200 lignes.**
- Fichiers au bon endroit (skill `saas` : features, `convex/` seulement dans le backend), noms en anglais, pas de code mort, pas de duplication évidente.
- **Chaque fonction backend a ses tests** (succès, visiteur, autre compte, entrées invalides, cas métier).
- Fonction publique modifiée : `pnpm sync-api` fait et `src/convex/api.ts` commité dans le frontend et l'admin.

## Format du rapport

```
## Verdict : ✅ OK  |  ⚠️ OK avec corrections  |  ⛔ À corriger avant merge

### ⛔ Bloquant
- fichier:ligne — problème — correction proposée

### ⚠️ À améliorer
- ...

### 💡 Suggestions
- ...

### Automatique
backend : typecheck ✔/✖ lines ✔/✖ secu ✔/✖ tests ✔/✖
frontend / admin : typecheck ✔/✖ lines ✔/✖ secu ✔/✖ design ✔/✖ tests ✔/✖
```

Être direct : pas de compliments de remplissage. Si tout est bon, le dire en une ligne.
