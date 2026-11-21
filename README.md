# kerane-skills

L'arsenal de skills dev de Kerane pour Claude Code : créer, coder, sécuriser et déployer des SaaS avec **TanStack Start, Convex, Better Auth, Tailwind, shadcn, pnpm et Vercel**, avec paiement **Airtel Money / Moov Money**.

## Installation (une fois)

```powershell
git clone https://github.com/kerane-dev/kerane-skills.git C:\dev\kerane-skills
cd C:\dev\kerane-skills
node install.mjs --external
```

Redémarre Claude Code, tape `/` : tes skills apparaissent.

Mise à jour : `git pull` puis `node install.mjs`.

## Le cycle d'un projet

```
/lance  →  /saas + /convex  →  /momo  →  /secu  →  /review  →  /commit  →  /deploy
 créer       coder              encaisser  auditer   relire      versionner   mettre en prod
```

| Skill | Rôle | Scripts |
|-------|------|---------|
| `/lance` | Crée un projet complet en une commande | `lance.mjs` → `01` à `07` |
| `/saas` | Architecture, structure, méthode d'ajout de fonctionnalité | |
| `/convex` | Règles backend : sécurité, index, fonctions internes, tests | |
| `/momo` | Paiement Mobile Money + abonnements | `add.mjs` + templates |
| `/secu` | Audit sécurité statique (bloque les commits dangereux) | `secu.mjs` |
| `/review` | Relecture de code avec rapport | |
| `/deploy` | Contrôle avant prod, rollback | `predeploy.mjs` |
| `/commit` | Commits, branches, PR | |
| `/webstyle` | Direction design sans look IA | |
| `/tarifgabon` | Grille de prix d'un SaaS au Gabon | |

## Créer un projet

Dans Claude Code, depuis `C:\dev` :

```
/lance caisse-boutique
```

Ou directement :

```powershell
node $HOME\.claude\skills\lance\scripts\lance.mjs caisse-boutique --github --link
```

| Étape | Ce qui est fait |
|-------|-----------------|
| 01 préflight | Node, pnpm, git, gh, vercel, réseau |
| 02 scaffold | `pnpm create convex@latest -t tanstack-start` |
| 03 structure | Schéma multi-organisation, `requireUser`/`requireMember`, plans FCFA, formatage, test d'autorisation, CLAUDE.md, CI, en-têtes de sécurité |
| 04 qualité | TypeScript strict, Vitest + convex-test, scripts `check` |
| 05 sécurité | `.gitignore` des secrets, audit, hook pre-commit |
| 06 git | Init, premier commit, dépôt GitHub privé |
| 07 vercel | Liaison + réglages prod restants |

Chaque étape est relançable. Reprendre : `--from=04`.

## Commandes dans un projet

```powershell
pnpm dev        # front + Convex
pnpm check      # typecheck + secu + tests
pnpm secu       # audit sécurité
```

## Skills communautaires installés avec `--external`

- `obra/superpowers` : méthode spec → plan → TDD → review, debug systématique.
- `get-convex/agent-skills` : recettes officielles Convex.

## Faire grandir l'arsenal

Chaque fois que tu corriges Claude deux fois de la même façon, ajoute la règle dans le skill concerné (ou crée un dossier `skills/<nom>/SKILL.md`), commit, `node install.mjs`.
