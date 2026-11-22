---
name: saas
description: Conventions et architecture des SaaS de Kerane (TanStack Start, Convex, Better Auth, Tailwind, shadcn, pnpm, Vercel). Utiliser pour démarrer la conception d'un SaaS, ajouter une fonctionnalité, ranger le code ou décider où va un fichier.
---

# saas : architecture et conventions

Pour **créer** le projet sur le disque : skill `lance`. Ce skill-ci définit comment un SaaS de Kerane est pensé et écrit.

## Décisions fixes (choisies par Kerane)

| Sujet | Décision |
|-------|----------|
| Stack | TanStack Start (`@tanstack/react-start`) + Convex + Better Auth (`@convex-dev/better-auth`) + Tailwind v4 + shadcn/ui + pnpm + Vercel |
| Langue de l'interface | **Français uniquement** |
| Langue du code | **Anglais** (variables, fonctions, tables, fichiers, commentaires techniques) |
| Rangement | **Par fonctionnalité** (`src/features/<feature>/`) |
| Tests | **Beaucoup** : chaque fonction backend a ses tests |
| Design | skill `webstyle` |
| Prix | jamais fixés à l'avance : skill `tarifgabon` (voir plus bas) |

Machine de dev : Windows + PowerShell. Commandes compatibles.

TanStack Start et les intégrations Convex évoluent vite : **vérifier la doc officielle** avant de toucher au router, aux providers ou à l'auth.

## Questions au démarrage d'un SaaS

Poser seulement ce qui n'est pas déjà connu :

1. **Le produit** : il fait quoi, pour qui, quel problème il règle ?
2. **Comptes** : un compte = **un utilisateur seul**, ou **une organisation** (équipe avec membres et rôles) ?
3. **Connexion** : lesquelles parmi **e-mail + mot de passe**, **Google**, **numéro de téléphone** (code SMS ou WhatsApp) ?
4. **Paiement** : le SaaS sera payant, gratuit, ou on ne sait pas encore ? (s'il est payant, `tarifgabon` sera appelé au moment voulu, pas maintenant)
5. **Les 3 à 5 fonctionnalités du lancement**, par ordre de priorité.

Résumer les réponses en quelques lignes et faire valider avant de coder.

## Modèle de comptes (selon la réponse 2)

**Utilisateur seul**
- Les données métier portent un `userId` indexé (`identity.subject`).
- Garde : `requireUser(ctx)` puis vérifier que `doc.userId === identity.subject`.

**Organisation**
- Tables `organizations`, `memberships` (rôles `owner`, `admin`, `member`).
- Les données métier portent un `orgId` indexé.
- Garde : `requireMember(ctx, orgId, roles?)` sur l'`orgId` **de la ressource chargée**.
- Routes connectées : `/app/$orgSlug/...`.

Dans les deux cas : jamais de confiance dans un `userId` ou `orgId` envoyé par le client.

## Connexion (selon la réponse 3)

- Better Auth avec uniquement les méthodes choisies.
- **Google** : identifiants OAuth dans `convex env`, URL de retour à déclarer chez Google pour le dev et la prod.
- **Téléphone** : plugin téléphone de Better Auth + un fournisseur d'envoi de SMS ou WhatsApp. **Demander à Kerane** quel fournisseur utiliser, et vérifier qu'il couvre le Gabon avant de l'intégrer.
- Numéros normalisés en `+241…` (Gabon) ou au format international si le SaaS vise d'autres pays.

## Structure

```
src/
  routes/                    # routes fichiers TanStack Router (fines : elles assemblent les features)
    __root.tsx
    index.tsx
    (auth)/
    app/...
  features/
    <feature>/               # ex. invoices/
      components/            # invoice-table.tsx, invoice-form.tsx
      hooks/                 # use-invoices.ts
      lib/                   # logique pure côté client
      index.ts               # exports publics de la feature
  components/
    ui/                      # shadcn restylés (webstyle)
    layout/                  # header, sidebar, shells
  lib/                       # format.ts, auth-client.ts, utils partagés
convex/
  schema.ts
  <feature>.ts               # backend de la feature : invoices.ts
  <feature>.test.ts          # tests de la feature
  lib/                       # auth.ts, plans.ts, logique métier pure
  http.ts  crons.ts  auth.config.ts
```

Règles :
- Une feature n'importe pas les fichiers internes d'une autre feature, seulement son `index.ts`.
- Un composant utilisé par plusieurs features va dans `src/components/`.
- Les routes restent fines : chargement de données et assemblage, pas de logique métier.

## Ajouter une fonctionnalité

1. **Schéma** : table avec `userId` ou `orgId` indexé selon le modèle de comptes, statuts en `v.union(v.literal(...))`.
2. **Backend** : `convex/<feature>.ts` selon le skill `convex`.
3. **Tests** : `convex/<feature>.test.ts`. **Chaque fonction** a au minimum :
   - le cas qui marche ;
   - un visiteur non connecté refusé ;
   - un autre utilisateur (ou une autre organisation) refusé ;
   - les entrées invalides refusées ;
   - les cas métier propres à la fonction (limites, doublons, statuts).
   Logique pure de `convex/lib/` et `src/features/*/lib/` : tests unitaires Vitest.
4. **Interface** : `src/features/<feature>/`, design selon `webstyle`. États chargement, vide, erreur. Mobile d'abord.
5. **Vérifier** : `pnpm check`, puis test dans le navigateur.
6. **Commit** : skill `commit`.

Petites étapes qui tournent. Pas de fonctionnalité « au cas où ».

## Prix et paiement

- **Aucun prix inventé** dans le code ou dans l'interface.
- Dès qu'une étape demande un prix (plans, page tarifs, limites d'un plan gratuit, essai), **appeler le skill `tarifgabon`**. Il analyse le projet et propose une grille ; Kerane valide ; les montants validés vont dans `convex/lib/plans.ts`.
- Encaissement : skill `momo`.

## Conventions

- Montants : entiers FCFA. Affichage `formatFCFA()`.
- Dates : timestamps ms, affichage `formatDate()` en `Africa/Libreville`.
- Fichiers en kebab-case (`invoice-table.tsx`), fonctions Convex en camelCase (`createInvoice`).
- Erreurs montrées à l'utilisateur : `throw new ConvexError("message clair en français")`.
- Formulaires : validation côté client pour le confort, **revalidée côté Convex**.
- Variables publiques : préfixe `VITE_`. Secrets : `pnpm exec convex env set`.

## Liens entre skills

`saas` (conception) → `lance` (création) → `convex` (backend) → `webstyle` (interface) → `tarifgabon` (prix) → `momo` (paiement) → `secu` → `review` → `commit` → `deploy`.
