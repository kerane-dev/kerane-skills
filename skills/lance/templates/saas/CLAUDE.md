# Règles du projet

SaaS de Kerane. Stack : TanStack Start, Convex, Better Auth, Tailwind v4, shadcn/ui, pnpm, Vercel.
Machine de dev : Windows + PowerShell.

## Skills à utiliser
- Backend Convex : `convex` (validateurs, requireUser/requireMember, index, fonctions internes)
- Paiements Mobile Money : `momo`
- Interface : `webstyle`
- Prix : `tarifgabon`
- Avant un merge : `review`. Avant la prod : `deploy`. Commits : `commit`.

## Non négociable
- Toute donnée métier a un `orgId` indexé ; tout accès passe par `requireMember`.
- Montants en entiers FCFA. Dates en ms. Affichage via `src/lib/format.ts`.
- Plans et prix uniquement dans `convex/lib/plans.ts`, jamais envoyés par le client.
- Secrets dans `convex env`, jamais dans le code, `.env` du front ou Vercel (sauf CONVEX_DEPLOY_KEY).
- Interface en français, code en anglais.
- `pnpm check` doit passer avant chaque commit.

## Commandes
- `pnpm dev` : front + Convex
- `pnpm check` : typecheck + audit sécurité + tests
- `pnpm secu` : audit sécurité seul
