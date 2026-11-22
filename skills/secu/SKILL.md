---
name: secu
description: Auditer la sécurité d'un projet de Kerane (secrets, fichiers .env, fonctions Convex sans validation ou sans contrôle d'accès, secrets exposés au front) et corriger les problèmes trouvés.
---

# secu : audit de sécurité

## Lancer l'audit

Dans chacun des 3 dépôts créés avec `lance`, le script est déjà dans `scripts/secu.mjs` :

```
pnpm secu
```

Sinon, depuis la racine du projet :

```
node ${CLAUDE_SKILL_DIR}/scripts/secu.mjs
```

Options : `--staged` (fichiers indexés seulement, utilisé par le hook pre-commit), `--json` (rapport machine).

Sortie en erreur (code 1) s'il reste au moins une **erreur**. Les **avertissements** doivent être traités ou justifiés.

## Ce que l'audit vérifie

| Règle | Niveau | Problème |
|-------|--------|----------|
| `env-tracked` | erreur | un `.env` est versionné |
| `secret` | erreur | clé ou token en dur (Stripe, GitHub, Groq, OpenAI, AWS, clé privée, CONVEX_DEPLOY_KEY…) |
| `no-args` | erreur | fonction Convex sans validateur `args` |
| `db-in-action` | erreur | `ctx.db` utilisé dans une action |
| `fetch-in-query` | erreur | `fetch` dans une query ou une mutation |
| `public-secret` | erreur | variable `VITE_*SECRET/TOKEN/PASSWORD*` exposée au navigateur |
| `no-auth` | avert. | fonction publique sans garde (`requireUser`, `requireAccount`, `requireAdmin`, `requireSuperAdmin`) |
| `client-amount` | avert. | mutation publique qui reçoit un montant du client |
| `filter-no-index` | avert. | `ctx.db.query(...).filter()` au lieu d'un index |
| `xss` | avert. | `dangerouslySetInnerHTML` |
| `collect` | info | `.collect()` à vérifier |

Exception justifiée : commentaire `// secu-ok: <raison>` sur la ligne concernée. Toujours écrire la raison.

## Corriger

1. Lancer l'audit, lire le rapport.
2. Corriger les erreurs une par une, selon le skill `convex`.
3. **Secret trouvé dans le code ou dans un commit** : le retirer ne suffit pas. Il faut **révoquer et régénérer la clé** chez le fournisseur, puis la mettre dans `pnpm exec convex env set`. Prévenir Kerane clairement.
4. `.env` versionné : `git rm --cached .env`, vérifier `.gitignore`, régénérer les secrets qu'il contenait.
5. Relancer jusqu'à 0 erreur.

## Ce que l'audit ne voit pas (à vérifier à la main)

L'audit est statique et ne remplace pas la relecture. Vérifier aussi :
- l'autorisation **par ressource** (une garde présente mais sur le mauvais `accountId`) ;
- les fonctions `convex/admin/` sans `requireAdmin` ;
- les droits admin qui reposeraient sur un e-mail non vérifié ;
- les fonctions internes appelées depuis un webhook dont le secret n'est pas vérifié ;
- les données renvoyées en trop par une query ;
- les limites de plan contournables ;
- les dépendances vulnérables : `pnpm audit --prod`.

## Mettre l'audit à jour

Le script source vit dans ce skill. Après l'avoir amélioré, le recopier dans les 3 dépôts de chaque projet (`scripts/secu.mjs`).

## Contrôles voisins

- `pnpm lines` : aucun fichier de plus de 200 lignes (skill `saas`).
- `pnpm design` (frontend et admin) : règles du skill `webstyle`.
