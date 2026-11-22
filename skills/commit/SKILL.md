---
name: commit
description: Écrire les commits, branches et pull requests des dépôts de Kerane (Conventional Commits en anglais), et découper proprement un gros changement en commits.
---

# commit : Git propre

## Avant de commiter

1. `pnpm check` passe dans le dépôt (le hook pre-commit lance déjà sécurité, 200 lignes et design).
2. `git diff --staged` : aucun `.env`, aucun `.kerane`, aucun fichier de debug.
3. Un commit = un changement logique. Un gros travail se découpe : schéma, backend, tests, interface.
4. Fonction Convex publique modifiée : commit dans le backend, `pnpm sync-api`, puis un commit `chore(api): sync api` dans le frontend et l'admin.

## Secret commité par erreur

Ne pas se contenter de le supprimer : il reste dans l'historique. Suivre tout de suite le plan « Clé ou secret exposé » du skill `secu` (`references/incidents.md`) : révoquer, régénérer, remplacer.

## Format (en anglais)

```
<type>(<scope>): <summary in imperative, lowercase, no period>

<optional body: why, not how>
```

Types : `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `style`, `chore`, `ci`, `build`.
Scope : la feature (`billing`, `invoices`, `auth`, `admin`, `api`, `ui`…).

```
feat(billing): add Airtel Money payment for Pro plan
fix(invoices): reject access from other accounts
refactor(plans): move price calculation to lib/plans
test(admins): cover unverified email case
chore(api): sync api
```

- Résumé ≤ 72 caractères.
- Changement cassant : `feat(api)!: ...` + `BREAKING CHANGE: ...` dans le corps.

## Branches

- **Au début du projet** (pas encore d'utilisateurs) : tout sur `main`.
- **Dès que le projet a des utilisateurs** : une branche par fonctionnalité, `main` = production.
  - `feat/<subject>`, `fix/<subject>`, `chore/<subject>` en kebab-case.
  - Même nom de branche dans les dépôts touchés par la même fonctionnalité (backend + frontend, par exemple).

## Pull request (quand on travaille en branches)

```
gh pr create --fill
```

```
## What
<1 à 3 lignes>

## Why
<le besoin>

## Checked
- [ ] pnpm check
- [ ] tested on mobile
- [ ] schema migration needed: yes/no
- [ ] pnpm sync-api done (if backend changed)
```

Avant de fusionner : skill `review`.

