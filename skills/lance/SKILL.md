---
name: lance
description: Créer un nouveau SaaS de Kerane de A à Z : dossier parent + 3 dépôts privés (<nom>-backend Convex, <nom>-frontend et <nom>-admin TanStack Start) avec socle, qualité, sécurité, Git, GitHub et déploiement. Utiliser pour /lance ou « crée-moi un nouveau projet ».
---

# lance : création d'un SaaS (3 dépôts)

Organisation de Kerane, toujours la même :

```
keran/                      ← dossier parent (pas un dépôt)
  keran-backend/            ← Convex : base de données, API, auth, paiements (seul dossier convex/)
  keran-frontend/           ← TanStack Start : l'app des utilisateurs
  keran-admin/              ← TanStack Start : le back-office
```

Les 3 dépôts utilisent **le même backend Convex**. Le frontend et l'admin reçoivent les types de l'API via `pnpm sync-api` (fichier `src/convex/api.ts`). Les 3 dépôts GitHub sont **toujours privés**.

## 1. Avant de lancer : les questions

Poser les questions de démarrage du skill `saas` (produit, comptes, connexion, paiement, premières fonctionnalités), plus :

- **Nom du projet** en kebab-case (ex. `keran`).
- **Domaines** : par défaut des sous-domaines (`app.<domaine>` pour le frontend, `admin.<domaine>` pour l'admin). Demander si c'est différent pour ce projet.
- **Vercel** : lier le frontend et l'admin dès maintenant, ou plus tard ?
- **E-mail du super-admin** (sera mis dans `SUPER_ADMIN_EMAILS`).

Résumer, faire valider, puis lancer.

## 2. Lancer

Depuis le dossier où créer le projet (ex. `C:\dev`) :

```
node ${CLAUDE_SKILL_DIR}/scripts/lance.mjs <nom> --accounts=user|org [--vercel]
```

- `--accounts=user` : un compte = un utilisateur seul. `--accounts=org` : organisations avec membres et rôles.
- `--vercel` : lie le frontend et l'admin à Vercel.
- `--no-github` (pas de dépôts GitHub), `--no-install`, `--from=04` (reprendre à une étape).

## 3. Les étapes

| # | Script | Ce qu'il fait |
|---|--------|---------------|
| 01 | `01-preflight.mjs` | Node ≥ 20, pnpm, git (identité), gh, vercel, accès npm |
| 02 | `02-scaffold.mjs` | Crée `<nom>/`, le backend Convex (+ init du projet Convex), le frontend et l'admin (`pnpm create @tanstack/start@latest`), ajoute Convex, Better Auth, Phosphor, retire lucide-react |
| 03 | `03-structure.mjs` | Backend : schéma selon le modèle de comptes, `requireUser`, `requireAccount`, `requireAdmin`, `requireSuperAdmin`, gestion des admins, **limitation des requêtes**, **journal de sécurité** + purge, plans **vides**, tests, CI qui déploie Convex, `sync-api`. Frontend et admin : `src/convex/api.ts`, formatage FCFA et tests, en-têtes de sécurité + CSP en mode rapport, CI. Admin : `useAdminAccess`. Partout : `security.yml` (gitleaks, audit) et Dependabot. CLAUDE.md dans chaque dépôt |
| 04 | `04-quality.mjs` | Scripts `typecheck`, `test`, `lines` (200 lignes), `secu`, `design` (frontend et admin), `check`, Vitest |
| 05 | `05-security.mjs` | `.gitignore` des secrets, hook pre-commit (secu + 200 lignes + design), premiers audits |
| 06 | `06-git.mjs` | Git, premier commit, 3 dépôts GitHub **privés** |
| 07 | `07-deploy.mjs` | Vercel si `--vercel`, puis liste des réglages manuels (clé de déploiement, secrets, domaines) |

Chaque étape est relançable sans rien casser. Progression dans `<nom>/.kerane/lance.json`.

## 4. Ton rôle pendant la pipeline

- **Étape 02** : les CLI Convex et TanStack posent des questions : laisser Kerane répondre. Si une commande a changé, vérifier la doc (docs.convex.dev, tanstack.com/start) et adapter.
- **Pause après 03** : un fichier existait déjà ? Le template est posé en `.kerane`. **Fusionner** (garder ce que le scaffold exige, ajouter le socle), supprimer le `.kerane`, puis `--from=04`.
- **Auth** : installer Better Auth dans le backend et le client dans le frontend et l'admin, en suivant labs.convex.dev/better-auth (guide TanStack Start). Autoriser les URL du frontend et de l'admin (`SITE_URL`, `ADMIN_URL`, origines de confiance). Activer la **vérification d'e-mail** : les droits admin en dépendent. Vérifier que le jeton transmet bien `emailVerified`.
- **lucide-react dans le scaffold** : le hook design bloquera le commit. Remplacer les icônes par Phosphor ou Heroicons (skill `webstyle`).
- **Fichiers de plus de 200 lignes** dans le scaffold : les découper.
- **Sécurité** : appliquer `references/auth.md` du skill `secu` pendant l'installation de Better Auth (limitation, mots de passe, 2FA obligatoire pour l'admin).
- **Après 06** : dans le backend, `pnpm sync-api` dès que Convex tourne, puis commit dans le frontend et l'admin.
- **Une étape échoue** : lire l'erreur, corriger, `--from=<étape>`. Ne jamais contourner un contrôle.

## 5. Après lance

Fonctionnalités : `saas` + `convex` (backend) + `webstyle` (interface). Prix : `tarifgabon`. Paiement : `momo`. Avant un merge : `review`. Mise en ligne : `deploy`.
