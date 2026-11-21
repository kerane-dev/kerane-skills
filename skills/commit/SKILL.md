---
name: commit
description: Écrire les commits, branches et pull requests de Kerane (format Conventional Commits en français), et découper proprement un gros changement en commits.
---

# commit : Git propre

## Avant de commiter

1. `pnpm check` doit passer (le hook pre-commit lance déjà `secu`).
2. `git diff --staged` : relire ce qui part. Aucun `.env`, aucun fichier `.kerane`, aucun fichier de debug.
3. Un commit = un changement logique. Un gros travail se découpe : schéma, backend, interface, tests.

## Format

```
<type>(<portée>): <résumé à l'impératif, en français, minuscule, sans point>

<corps optionnel : pourquoi, pas comment>
```

Types : `feat` (fonctionnalité), `fix` (correction), `refactor`, `perf`, `test`, `docs`, `style` (formatage), `chore` (outillage, dépendances), `ci`, `build`.

Portée : le domaine (`billing`, `orgs`, `auth`, `momo`, `ui`...).

Exemples :
```
feat(momo): ajoute le paiement Airtel Money pour le plan Pro
fix(orgs): refuse l'accès aux membres retirés
refactor(billing): sépare le calcul des prix dans lib/plans
chore(deps): met à jour convex
```

- Résumé ≤ 72 caractères.
- Changement cassant : `feat(api)!: ...` + ligne `BREAKING CHANGE: ...` dans le corps.

## Branches

- `main` = production. On ne commite pas directement dessus quand le projet a des utilisateurs.
- Branches : `feat/<sujet>`, `fix/<sujet>`, `chore/<sujet>` en kebab-case.

## Pull request

```
gh pr create --fill
```

Description :
```
## Quoi
<ce qui change, en 1 à 3 lignes>

## Pourquoi
<le besoin>

## Vérifié
- [ ] pnpm check
- [ ] testé sur mobile
- [ ] migration de schéma nécessaire : oui/non
```

Avant de merger : skill `review`.
