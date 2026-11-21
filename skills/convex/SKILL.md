---
name: convex
description: Écrire ou relire du code backend Convex (schéma, queries, mutations, actions, webhooks, crons, tests) selon les règles de sécurité et de performance de Kerane.
---

# convex : règles backend

S'applique à tout fichier de `convex/`. Kerane débute avec Convex : expliquer en une phrase le pourquoi d'une règle la première fois qu'elle apparaît. Si une API semble avoir changé, vérifier docs.convex.dev. Pour les recettes officielles (auth, migrations, composants), les skills `get-convex/agent-skills` peuvent être installés en complément.

## Les 3 types de fonctions

- **query** : lit, déterministe, pas de réseau. Réactive : l'interface se met à jour seule.
- **mutation** : écrit, transactionnelle, pas de réseau.
- **action** : appels externes (agrégateur, IA, e-mail). Pas de `ctx.db` : passer par `ctx.runQuery` / `ctx.runMutation`.

Lancer une action depuis une mutation : `await ctx.scheduler.runAfter(0, internal.module.fn, args)`.

## Sécurité (non négociable)

1. **`args` avec validateurs `v.*` sur toutes les fonctions.**
2. **Interne par défaut** : `internalQuery` / `internalMutation` / `internalAction` pour tout ce que le client n'appelle pas. Webhooks, activation d'abonnement, crons : toujours internes.
3. **`requireUser(ctx)` ou `requireMember(ctx, orgId, roles?)` en première ligne** de chaque fonction publique (`convex/lib/auth.ts`).
4. **Autorisation par ressource** : charger la donnée, puis `requireMember(ctx, doc.orgId)`. Ne jamais faire confiance à un `orgId`/`userId` envoyé par le client.
5. Ne renvoyer que les champs utiles à l'écran. Jamais de secrets, de références internes de paiement, de données d'autres orgs.
6. Montants calculés côté serveur, jamais reçus du client.
7. Fonction publique volontairement ouverte (page publique) : `// secu-ok: public` sur la ligne de déclaration.

L'audit `pnpm secu` vérifie automatiquement une partie de ces règles.

## Schéma et index

- `defineSchema` / `defineTable` dans `convex/schema.ts`.
- **Pas de `.filter()` sur une table qui grossit** : index + `.withIndex()`.
- Index nommés `by_<champ>` ou `by_<a>_<b>` dans l'ordre des champs.
- `orgId` toujours indexé (souvent `by_orgId_createdAt`).
- Montants en entiers FCFA, dates en ms.
- Changement de schéma sur des données existantes : champ `v.optional` d'abord, migration, puis champ obligatoire.

## Performance

- Pas de `.collect()` non borné : `.paginate(paginationOpts)` avec `paginationOptsValidator`, ou `.take(n)`.
- Une query renvoie ce dont l'écran a besoin, pas la table.
- Dans une action, une seule mutation interne qui fait tout plutôt que plusieurs `runMutation` d'affilée.
- `Promise.all` pour charger plusieurs documents liés.

## HTTP, crons, fichiers

- `convex/http.ts` : `httpRouter()` + `httpAction`. Un webhook vérifie son secret, puis appelle une mutation interne **idempotente**.
- `convex/crons.ts` : `cronJobs()` → fonctions internes.
- Fichiers : `ctx.storage.generateUploadUrl()` dans une mutation, on stocke l'`Id<"_storage">`.

## Code

- Un fichier par domaine. Logique métier pure dans `convex/lib/` (testable sans Convex).
- **Ne jamais modifier `convex/_generated/`.**
- `pnpm dev` lancé pendant le dev pour voir les erreurs de schéma et de types en direct.

## Tests (convex-test + Vitest)

Modèle : `convex/orgs.test.ts`. Pour chaque domaine sensible :
- le bon utilisateur réussit ;
- un utilisateur d'une autre organisation est refusé ;
- un visiteur non connecté est refusé ;
- les cas métier critiques (limites de plan, double paiement).

## Checklist d'une fonction

- [ ] `args` validés
- [ ] publique seulement si nécessaire
- [ ] `requireUser` / `requireMember` en tête
- [ ] accès via index
- [ ] liste bornée
- [ ] aucun champ sensible renvoyé
- [ ] idempotente si rejouable
- [ ] testée si elle touche à l'accès ou à l'argent
