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
| Dépôts | **3 dépôts privés** par SaaS : `<nom>-backend` (Convex), `<nom>-frontend`, `<nom>-admin` (TanStack Start), dans un dossier parent `<nom>/` |
| Taille des fichiers | **200 lignes maximum** par fichier de code (`pnpm lines`) |
| Tests | **Beaucoup** : chaque fonction backend a ses tests |
| Admin | **Super-admin** par e-mail (`SUPER_ADMIN_EMAILS`), qui nomme les autres admins depuis l'admin |
| Commits | en anglais (skill `commit`) |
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

Dans les deux cas, toute table métier porte un **`accountId`** indexé, et chaque accès passe par **`requireAccount(ctx, doc.accountId)`** (`convex/lib/account.ts`, posé par `lance`). Jamais de confiance dans un id envoyé par le client.

- **Utilisateur seul** (`--accounts=user`) : `accountId` = l'utilisateur. `currentAccount(ctx)` donne le compte connecté.
- **Organisation** (`--accounts=org`) : `accountId` = l'organisation. Tables `organizations`, `memberships` (rôles `owner`, `admin`, `member`). `requireAccount(ctx, accountId, ["owner", "admin"])` pour limiter par rôle. Routes : `/app/$orgSlug/...`.

## Admin (dépôt `<nom>-admin`)

- **Super-admin** : e-mail(s) dans la variable Convex `SUPER_ADMIN_EMAILS`. Il nomme ou retire les autres admins (`convex/admins.ts`).
- **Admins** : table `admins` (par e-mail). Droits uniquement avec un **e-mail vérifié**.
- Fonctions réservées à l'admin : `convex/admin/<feature>.ts`, avec `requireAdmin(ctx)` (ou `requireSuperAdmin`) en tête.
- Côté interface, `useAdminAccess()` sert à l'affichage ; la sécurité est toujours côté Convex.

## Connexion (selon la réponse 3)

- Better Auth avec uniquement les méthodes choisies.
- **Google** : identifiants OAuth dans `convex env`, URL de retour à déclarer chez Google pour le dev et la prod.
- **Téléphone** : plugin téléphone de Better Auth + un fournisseur d'envoi de SMS ou WhatsApp. **Demander à Kerane** quel fournisseur utiliser, et vérifier qu'il couvre le Gabon avant de l'intégrer.
- Numéros normalisés en `+241…` (Gabon) ou au format international si le SaaS vise d'autres pays.

## Structure (3 dépôts)

```
<nom>/
  <nom>-backend/
    convex/
      schema.ts
      <feature>.ts            # fonctions de la feature : invoices.ts
      <feature>.test.ts
      admin/<feature>.ts      # fonctions réservées à l'admin
      lib/                    # auth.ts, account.ts, plans.ts, logique métier pure (+ tests)
      http.ts  crons.ts  auth.config.ts
    scripts/sync-api.mjs      # contrat d'API → frontend et admin
  <nom>-frontend/  et  <nom>-admin/
    src/
      routes/                 # fines : elles assemblent les features
      features/<feature>/
        components/           # invoice-table.tsx, invoice-form.tsx
        hooks/                # use-invoices.ts
        lib/                  # logique pure côté client (+ tests)
        index.ts              # exports publics de la feature
      components/ui/          # shadcn restylés (webstyle)
      components/layout/
      convex/api.ts           # généré par pnpm sync-api, ne pas modifier
      lib/                    # format.ts, auth-client.ts
```

Règles :
- **Seul le backend contient `convex/`.** Le frontend et l'admin appellent Convex via `src/convex/api.ts`.
- Après chaque changement d'une fonction publique : `pnpm sync-api` dans le backend, puis commit dans le frontend et l'admin.
- **200 lignes maximum par fichier.** Au-delà : découper (sous-composants, hooks, fonctions de `lib/`).
- Une feature n'importe pas les fichiers internes d'une autre feature, seulement son `index.ts`.
- Un composant partagé par plusieurs features va dans `src/components/`.

## Ajouter une fonctionnalité

1. **Schéma** (backend) : table avec `accountId` indexé, statuts en `v.union(v.literal(...))`.
2. **Backend** : `convex/<feature>.ts` selon le skill `convex`, puis `pnpm sync-api`.
3. **Tests** : `convex/<feature>.test.ts`. **Chaque fonction** a au minimum :
   - le cas qui marche ;
   - un visiteur non connecté refusé ;
   - un autre compte refusé ;
   - les entrées invalides refusées ;
   - les cas métier propres à la fonction (limites, doublons, statuts).
   Logique pure de `convex/lib/` et `src/features/*/lib/` : tests unitaires Vitest.
4. **Interface** (frontend et/ou admin) : `src/features/<feature>/`, design selon `webstyle`. États chargement, vide, erreur. Mobile d'abord.
5. **Vérifier** : `pnpm check` dans chaque dépôt touché, puis test dans le navigateur.
6. **Commit** : skill `commit`.

Petites étapes qui tournent. Pas de fonctionnalité « au cas où ».

## Sécurité

Le skill `secu` s'applique **pendant** l'écriture de chaque fonctionnalité, pas à la fin :
- accès et données : `references/acces.md`, `references/donnees.md` ;
- formulaires, fichiers, liens, webhooks : `references/attaques.md` ;
- connexion (e-mail, Google, téléphone) : `references/auth.md` ;
- fonctionnalités IA : `references/ia.md`.

Toute mutation coûteuse ou abusable passe par `rateLimit`, toute action sensible par `logSecurityEvent`.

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
