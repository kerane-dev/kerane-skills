---
name: lance
description: Créer un nouveau SaaS ou une nouvelle app de Kerane de A à Z en une commande (scaffold TanStack Start + Convex, socle SaaS, qualité, sécurité, Git, GitHub, Vercel). Utiliser pour /lance ou "crée-moi un nouveau projet".
---

# lance : pipeline de création de projet

Pipeline de scripts numérotés qui créent un projet propre et sécurisé dès la première minute. Chaque script est **idempotent** (relançable sans casser) et note sa progression dans `<projet>/.kerane/lance.json`.

## Avant de lancer

Demander seulement ce qui manque :
1. **Nom du projet** en kebab-case (ex. `caisse-boutique`).
2. **GitHub** : créer un dépôt privé ? (par défaut oui si `gh` est connecté)
3. **Vercel** : lier le projet maintenant ? (par défaut oui si `vercel` est connecté)

## Lancer

Depuis le dossier parent où créer le projet (ex. `C:\dev`) :

```
node ${CLAUDE_SKILL_DIR}/scripts/lance.mjs <nom> --github --link
```

Options : `--public` (dépôt public), `--no-install` (sans installer les dépendances), `--from=04` (reprendre à une étape).

## Les étapes

| # | Script | Ce qu'il fait |
|---|--------|---------------|
| 01 | `01-preflight.mjs` | Vérifie Node ≥ 20, pnpm, git (identité), gh, vercel, accès au registre npm |
| 02 | `02-scaffold.mjs` | `pnpm create convex@latest <nom> -t tanstack-start` |
| 03 | `03-structure.mjs` | Pose le socle : schéma (orgs, membres, abonnements, paiements), `requireUser`/`requireMember`, plans en FCFA, formatage, test d'autorisation, CLAUDE.md, CI GitHub, `vercel.json` avec en-têtes de sécurité |
| 04 | `04-quality.mjs` | Scripts `typecheck`, `test`, `secu`, `check`, TypeScript strict, Vitest + convex-test |
| 05 | `05-security.mjs` | `.gitignore` des secrets, audit `scripts/secu.mjs`, hook pre-commit qui bloque les commits dangereux |
| 06 | `06-git.mjs` | `git init`, premier commit, dépôt GitHub privé |
| 07 | `07-vercel.mjs` | `vercel link` et liste des réglages manuels (clé de déploiement Convex, secrets) |

## Ton rôle pendant la pipeline

- **Étape 02** : le CLI Convex peut poser des questions (connexion, nom du projet Convex). Laisser Kerane y répondre dans le terminal. Si la commande a changé, consulter docs.convex.dev/quickstart/tanstack-start et adapter.
- **Pause après 03** : le scaffold crée déjà certains fichiers (`convex/schema.ts`…). Le script pose alors le template à côté en `.kerane`. **Fusionner** intelligemment : garder ce que le scaffold exige (config, providers, auth Better Auth) et ajouter les tables et règles du template. Supprimer le `.kerane`, puis `--from=04`.
- **Après 02** : installer Better Auth en suivant labs.convex.dev/better-auth (guide TanStack Start). Les helpers `requireUser` utilisent `ctx.auth.getUserIdentity()`, compatible.
- **Si une étape échoue** : lire l'erreur, corriger, relancer avec `--from=<étape>`. Ne jamais contourner l'audit de sécurité.
- **À la fin** : lancer `pnpm dev`, vérifier que la page s'affiche, puis `pnpm check`.

## Après lance

- Ajouter des fonctionnalités : skills `saas` et `convex`.
- Paiements Airtel/Moov : skill `momo`.
- Avant un merge : `review`. Avant la prod : `deploy`.
