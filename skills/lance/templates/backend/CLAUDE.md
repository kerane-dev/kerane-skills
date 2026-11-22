# __NAME__-backend

Backend Convex du SaaS __NAME__ : base de données, API, auth, paiements.
**Seul dépôt qui contient un dossier `convex/`.** Utilisé par `__NAME__-frontend` et `__NAME__-admin`.

## Skills
`saas` (architecture) · `convex` (règles backend) · `momo` (paiement) · `tarifgabon` (prix) · `secu` · `review` · `commit` · `deploy`

## Non négociable
- Aucun fichier de plus de 200 lignes (`pnpm lines`).
- Chaque fonction a ses tests (`convex/<feature>.test.ts`).
- `args` validés + `requireUser` / `requireAccount` / `requireAdmin` en tête de chaque fonction publique.
- Fonctions de l'admin : `requireAdmin` (ou `requireSuperAdmin`), dans `convex/admin/`.
- Aucun prix inventé : `convex/lib/plans.ts` se remplit avec le skill `tarifgabon`.
- Secrets uniquement dans `pnpm exec convex env set`.
- Code en anglais, messages d'erreur pour l'utilisateur en français.

## Après chaque changement d'une fonction publique
`pnpm sync-api` : met à jour `src/convex/api.ts` dans le frontend et l'admin.

## Commandes
- `pnpm dev` : Convex en mode dev
- `pnpm check` : typecheck + 200 lignes + sécurité + tests
- `pnpm sync-api` : contrat d'API vers frontend et admin
