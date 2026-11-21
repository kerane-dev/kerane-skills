---
name: review
description: Relire du code de Kerane avant un commit, un merge ou une mise en prod (diff Git, fichiers modifiés, pull request) : sécurité, autorisation Convex, performance, types, interface, tests.
---

# review : relecture de code

## Étapes

1. **Périmètre** : `git status` puis `git diff` (ou `git diff main...HEAD` pour une branche). Lire chaque fichier modifié **en entier**, pas seulement les lignes du diff.
2. **Automatique** : `pnpm check` (typecheck + secu + tests). Noter chaque échec.
3. **Manuel**, avec la grille ci-dessous.
4. **Rapport**, au format plus bas.
5. Si Kerane le demande : corriger, puis relancer `pnpm check`.

## Grille

**Sécurité et accès (bloquant)**
- Chaque fonction publique : `args` validés, `requireUser`/`requireMember` sur le **bon** `orgId` (celui de la ressource chargée, pas celui envoyé par le client).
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
- Respect du skill `webstyle`.

**Maintenabilité**
- Fichiers au bon endroit (skill `saas`), noms clairs, pas de code mort, pas de duplication évidente.
- Tests ajoutés pour tout ce qui touche à l'accès ou à l'argent.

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
typecheck ✔/✖ · secu ✔/✖ (n erreurs) · tests ✔/✖
```

Être direct : pas de compliments de remplissage. Si tout est bon, le dire en une ligne.
