# __NAME__-__ROLE__

Interface `__ROLE__` du SaaS __NAME__ (TanStack Start). **Aucun dossier `convex/` ici** : le backend vit dans `__NAME__-backend`.

## Skills
`saas` (architecture) · `webstyle` (design, obligatoire) · `secu` · `review` · `commit` · `deploy`

## Backend
- Appels Convex via `src/convex/api.ts`, généré par `pnpm sync-api` dans `__NAME__-backend`. Ne pas le modifier.
- Besoin d'une nouvelle fonction ? Elle s'écrit dans `__NAME__-backend` (skill `convex`), puis `pnpm sync-api`.
- Auth : client Better Auth relié au backend Convex (guide TanStack Start de labs.convex.dev/better-auth). L'URL de ce site doit être autorisée côté backend (SITE_URL / ADMIN_URL).

## Non négociable
- Aucun fichier de plus de 200 lignes (`pnpm lines`).
- Design : polices Geist, DM Sans ou Outfit, titres 28 / 22 / 18 px en 400, shadcn/ui, icônes Phosphor ou Heroicons, jamais lucide-react (`pnpm design`).
- Rangement par fonctionnalité : `src/features/<feature>/`.
- Interface en français, code en anglais.
- Tests de la logique client (`*.test.ts`).
- Jamais de secret dans une variable `VITE_`.

## Commandes
- `pnpm dev`
- `pnpm check` : typecheck + 200 lignes + sécurité + design + tests
