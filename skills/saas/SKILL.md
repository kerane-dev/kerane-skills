---
name: saas
description: Conventions et architecture des SaaS de Kerane (TanStack Start, Convex, Better Auth, Tailwind, shadcn, pnpm, Vercel). Utiliser pour ajouter une fonctionnalité, structurer un projet existant ou décider où va un fichier.
---

# saas : architecture et conventions

Pour **créer** un projet, utiliser le skill `lance`. Ce skill-ci sert à tout le reste : ajouter une fonctionnalité, ranger le code, choisir un pattern.

## Stack

- TanStack Start (`@tanstack/react-start`) + TanStack Router, routes fichiers dans `src/routes`.
- Convex (base, backend, temps réel) + `@tanstack/react-query` + `@convex-dev/react-query`.
- Better Auth via `@convex-dev/better-auth`.
- Tailwind v4 + shadcn/ui personnalisés (skill `webstyle`).
- pnpm uniquement. TypeScript strict. Windows + PowerShell : commandes compatibles.

TanStack Start et les intégrations Convex bougent vite : **vérifier la doc officielle** avant de toucher au router, aux providers ou à l'auth.

Projet existant en Next.js + Supabase : rester sur sa stack sauf demande de migration.

## Structure

```
src/
  routes/
    __root.tsx
    index.tsx            # landing
    (auth)/              # connexion, inscription
    app/$orgSlug/        # zone connectée, toujours scopée à une organisation
  components/
    ui/                  # shadcn modifiés
    <feature>/           # composants par fonctionnalité
  lib/                   # format.ts, client auth, utils
  hooks/
convex/
  schema.ts
  <domaine>.ts           # orgs.ts, billing.ts, invoices.ts...
  <domaine>.test.ts
  lib/                   # auth.ts, plans.ts, logique métier pure
  payments/              # adaptateurs Mobile Money (skill momo)
  http.ts  crons.ts  auth.config.ts
scripts/secu.mjs         # audit (skill secu)
```

## Socle multi-organisation

- Utilisateurs : Better Auth. `userId = identity.subject`.
- `organizations`, `memberships` (owner, admin, member), `subscriptions`, `payments`.
- **Toute table métier a un `orgId` indexé.** Un utilisateur solo = une organisation de 1.
- URL de la zone connectée : `/app/$orgSlug/...`. La route résout le slug, le backend revérifie avec `requireMember`.
- Plans et limites dans `convex/lib/plans.ts`, vérifiés côté Convex.

## Ajouter une fonctionnalité (méthode)

1. **Schéma** : nouvelle table avec `orgId`, index nécessaires, statuts en `v.union(v.literal(...))`.
2. **Backend** : `convex/<domaine>.ts` selon le skill `convex`. Logique métier pure dans `convex/lib/`.
3. **Test** : `convex/<domaine>.test.ts`, au minimum « un autre utilisateur est refusé ».
4. **Interface** : route + composants. États chargement, vide, erreur. Mobile d'abord.
5. **Vérifier** : `pnpm check`, puis tester dans le navigateur.
6. **Commit** : skill `commit`.

Avancer par petites étapes qui tournent. Pas de fonctionnalité « au cas où ».

## Conventions

- Montants : entiers FCFA. Affichage `formatFCFA()` (`src/lib/format.ts`).
- Dates : timestamps ms, affichage `formatDate()` en `Africa/Libreville`.
- Interface en français, code en anglais.
- Fichiers composants en kebab-case, fonctions Convex en camelCase.
- Variables publiques front : préfixe `VITE_`. Secrets : `pnpm exec convex env set`.
- Erreurs utilisateur : `throw new ConvexError("message lisible en français")`.
- Formulaires : validation côté client pour le confort, **revalidée côté Convex** pour la sécurité.

## Liens entre skills

`lance` crée → `saas` organise → `convex` écrit le backend → `momo` encaisse → `secu` audite → `review` relit → `deploy` met en prod → `commit` versionne. Interface : `webstyle`. Prix : `tarifgabon`.
