# kerane-skills

L'arsenal de skills dev de Kerane pour Claude Code : concevoir, créer, coder, sécuriser et déployer des SaaS avec **TanStack Start, Convex, Better Auth, Tailwind, shadcn/ui, pnpm et Vercel**, avec paiement **Airtel Money / Moov Money**.

## Installation (une fois)

```powershell
git clone https://github.com/kerane-dev/kerane-skills.git C:\dev\kerane-skills
cd C:\dev\kerane-skills
node install.mjs --external
```

Redémarre Claude Code, tape `/` : tes skills apparaissent. Mise à jour : `git pull` puis `node install.mjs`.

## Organisation d'un SaaS

```
keran/
  keran-backend/     Convex : base, API, auth, paiements (seul dossier convex/)
  keran-frontend/    TanStack Start : app des utilisateurs   → app.<domaine>
  keran-admin/       TanStack Start : back-office            → admin.<domaine>
```

3 dépôts GitHub **privés**, un seul backend Convex, types partagés par `pnpm sync-api`. **Aucun fichier de plus de 200 lignes.**

## Les skills

| Skill | Rôle | Scripts |
|-------|------|---------|
| `/saas` | Décisions, questions de départ, architecture, méthode | `check-lines.mjs` |
| `/lance` | Crée le dossier et les 3 dépôts en une commande | `lance.mjs` → `01` à `07` |
| `/convex` | Règles backend, gardes d'accès, tests, synchro API | |
| `/webstyle` | Design : polices, shadcn, icônes, anti-slop | `check-design.mjs` |
| `/tarifgabon` | Analyse et stratégie de prix (Gabon, Afrique) | |
| `/momo` | Paiement Mobile Money et abonnements | `add.mjs` + templates |
| `/secu` | Sécurité complète : accès, attaques, auth, données, secrets, incidents, IA, audit avant prod | `secu.mjs`, `backup.mjs` + 8 fiches |
| `/review` | Relecture de code avec rapport | |
| `/commit` | Commits, branches, PR | |
| `/deploy` | Ordre de déploiement, contrôle avant prod, rollback | `predeploy.mjs` |

## Créer un SaaS

Dans Claude Code, depuis `C:\dev` : `/lance keran`. Claude pose d'abord ses questions, puis lance :

```powershell
node $HOME\.claude\skills\lance\scripts\lance.mjs keran --accounts=org --vercel
```

| Étape | Ce qui est fait |
|-------|-----------------|
| 01 | Vérifie la machine |
| 02 | Crée `keran/` et les 3 dépôts (Convex, TanStack Start ×2) |
| 03 | Socle : schéma, gardes d'accès, super-admin et admins, plans vides, tests, CI, sync-api |
| 04 | Scripts `check`, TypeScript strict, Vitest |
| 05 | Secrets, hook pre-commit (sécurité + 200 lignes + design), CI de sécurité, Dependabot |
| 06 | Git et 3 dépôts GitHub privés |
| 07 | Vercel et réglages de prod |

Reprendre une étape : `--from=04`.

## Dans chaque dépôt

```powershell
pnpm dev
pnpm check      # typecheck + 200 lignes + sécurité (+ design) + tests
pnpm sync-api   # backend uniquement : met à jour l'API du frontend et de l'admin
```

## Skills communautaires (`--external`)

- `obra/superpowers` : méthode spec → plan → TDD → review, debug systématique.
- `get-convex/agent-skills` : recettes officielles Convex.

## Faire grandir l'arsenal

Chaque fois que tu corriges Claude deux fois de la même façon, ajoute la règle dans le skill concerné, commit, `node install.mjs`.
