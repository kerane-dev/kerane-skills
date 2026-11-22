---
name: convex
description: Écrire ou relire le backend Convex d'un SaaS de Kerane (dépôt <nom>-backend) : schéma, queries, mutations, actions, webhooks, crons, fonctions admin, tests, synchro de l'API vers le frontend et l'admin.
---

# convex : règles backend

S'applique au dossier `convex/` du dépôt **`<nom>-backend`**, le seul qui en contient un. Kerane débute avec Convex : expliquer en une phrase le pourquoi d'une règle la première fois qu'elle apparaît. API qui semble avoir changé : vérifier docs.convex.dev. Les skills officiels `get-convex/agent-skills` peuvent compléter (auth, migrations, composants).

## Les 3 types de fonctions

- **query** : lit, déterministe, pas de réseau. Réactive : l'interface se met à jour seule.
- **mutation** : écrit, transactionnelle, pas de réseau.
- **action** : appels externes (agrégateur, IA, e-mail). Pas de `ctx.db` : passer par `ctx.runQuery` / `ctx.runMutation`.

Lancer une action depuis une mutation : `await ctx.scheduler.runAfter(0, internal.module.fn, args)`.

## Sécurité (non négociable)

1. **`args` validés avec `v.*` sur toutes les fonctions.**
2. **Interne par défaut** : `internalQuery` / `internalMutation` / `internalAction` pour tout ce que le client n'appelle pas (webhooks, crons, activation d'abonnement).
3. **Une garde en première ligne** de chaque fonction publique (`convex/lib/auth.ts`, `convex/lib/account.ts`) :
   - `requireUser(ctx)` : connecté ;
   - `requireAccount(ctx, accountId, roles?)` : la ressource appartient au compte (utilisateur ou organisation selon le projet) ;
   - `requireAdmin(ctx)` / `requireSuperAdmin(ctx)` : fonctions de l'admin, rangées dans `convex/admin/`.
4. **Autorisation par ressource** : charger le document, puis `requireAccount(ctx, doc.accountId)`. Ne jamais faire confiance à un id envoyé par le client.
5. Ne renvoyer que les champs utiles à l'écran. Jamais de secrets, de références internes de paiement, de données d'un autre compte.
6. Montants et plans calculés côté serveur (`convex/lib/plans.ts`), jamais reçus du client.
7. Fonction publique volontairement ouverte : `// secu-ok: public` sur la ligne de déclaration, avec la raison.
8. **Mutation coûteuse ou abusable** (paiement, message, invitation, IA, écriture admin) : `await rateLimit(ctx, "<limite>", key)` (`convex/lib/rate-limit.ts`).
9. **Action sensible** (droits, paiement, suppression, export) : `logSecurityEvent(ctx, {...})`, données personnelles masquées avec `mask()`.
10. Références, tokens, codes : `crypto.randomUUID()`, jamais `Math.random()`.

Pour tout le reste (fichiers envoyés, webhooks, IA, données personnelles) : skill `secu`.

`pnpm secu` vérifie automatiquement une partie de ces règles.

## Schéma et index

- `defineSchema` / `defineTable` dans `convex/schema.ts`.
- Toute table métier : `accountId: v.string()` + index `by_accountId` (ou `by_accountId_createdAt`).
- **Pas de `.filter()` sur une table qui grossit** : index + `.withIndex()`. Index nommés `by_<a>_<b>` dans l'ordre des champs.
- Statuts en `v.union(v.literal(...))`. Montants en entiers FCFA, dates en ms.
- Données déjà en prod : nouveau champ en `v.optional` d'abord, migration, puis obligatoire.

## Performance

- Pas de `.collect()` non borné : `.paginate(paginationOpts)` ou `.take(n)`.
- Une query renvoie ce dont l'écran a besoin, pas la table.
- Dans une action : une seule mutation interne qui fait tout, plutôt que plusieurs `runMutation`.
- `Promise.all` pour charger des documents liés.

## Organisation

- Un fichier par feature (`invoices.ts`), fonctions admin dans `admin/invoices.ts`.
- **200 lignes maximum par fichier** : sinon découper (`invoices/queries.ts`, `invoices/mutations.ts`, logique dans `lib/`).
- Logique métier pure dans `convex/lib/` : testable sans Convex.
- `convex/http.ts` : webhooks (`httpRouter` + `httpAction`), secret vérifié, mutation interne **idempotente**.
- `convex/crons.ts` : tâches planifiées vers des fonctions internes.
- Fichiers : `ctx.storage.generateUploadUrl()` dans une mutation, on stocke l'`Id<"_storage">`.
- **Ne jamais modifier `convex/_generated/`.**

## Synchro vers le frontend et l'admin

Après tout ajout, renommage ou changement d'arguments d'une fonction **publique** :

```
pnpm sync-api
```

Puis commit de `src/convex/api.ts` dans `<nom>-frontend` et `<nom>-admin`. Les fonctions internes ne sont pas exposées.

## Tests (beaucoup : chaque fonction)

`convex/<feature>.test.ts` avec `convex-test` + Vitest. Modèles : `admins.test.ts`, `orgs.test.ts`. Pour **chaque** fonction :
- le cas qui marche ;
- visiteur non connecté refusé ;
- autre compte refusé ;
- admin requis refusé pour un non-admin (fonctions `admin/`) ;
- entrées invalides refusées ;
- cas métier (limites de plan, doublons, transitions de statut, idempotence).

Variables d'environnement dans un test : `vi.stubEnv("NOM", "valeur")`. Logique de `lib/` : tests unitaires directs.

## Checklist d'une fonction

- [ ] `args` validés
- [ ] publique seulement si nécessaire
- [ ] garde d'accès en tête
- [ ] accès via index, liste bornée
- [ ] aucun champ sensible renvoyé
- [ ] idempotente si rejouable
- [ ] tests écrits et verts
- [ ] fichier sous 200 lignes
- [ ] `pnpm sync-api` si publique
