# Secrets et chaîne d'approvisionnement (OWASP A02, A03, A08)

## Secrets

- Backend : `pnpm exec convex env set NOM valeur` (dev) et `--prod` (prod). Valeurs différentes entre dev et prod.
- Frontend / admin : uniquement des valeurs publiques (`VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`). Tout `VITE_` finit dans le navigateur.
- Vercel : aucune clé secrète du backend. GitHub du backend : seulement `CONVEX_DEPLOY_KEY` (secret Actions).
- Jamais de secret dans le code, les commits, les captures d'écran, les messages à Claude.
- `.env.local` reste local. `.env.example` ne contient que des noms et des valeurs d'exemple.

## Scans automatiques (en place via `lance`)

- **Hook pre-commit** : `secu.mjs --staged` bloque les secrets et les erreurs avant le commit.
- **`security.yml`** (chaque push, chaque PR, chaque lundi) :
  - `gitleaks` sur **tout l'historique** (un secret supprimé reste dans les anciens commits) ; gratuit pour les dépôts d'un compte personnel, licence nécessaire pour une organisation GitHub ;
  - `pnpm audit --prod --audit-level=high` ;
  - `secu.mjs`.
- **Dependabot** (`dependabot.yml`) : pull requests hebdomadaires de mises à jour. Les relire, laisser la CI passer, puis fusionner rapidement les correctifs de sécurité.

## Dépendances

- Avant d'ajouter un paquet : nécessaire ? maintenu (dernière version récente) ? populaire ? nom exact (attention aux typosquats : `reactt`, `convexx`…) ?
- `pnpm-lock.yaml` toujours commité ; CI en `--frozen-lockfile`.
- Pas de script d'installation inconnu : pnpm bloque par défaut les scripts `postinstall` des dépendances ; n'autoriser (`pnpm approve-builds`) que ceux qu'on comprend.
- Retirer les paquets inutilisés.

## Configuration (A02)

- Mode dev jamais exposé en prod (déploiements Convex distincts dev / prod).
- Aucune route de debug, de seed ou d'admin cachée laissée publique.
- Dashboards (Convex, Vercel, GitHub, agrégateur, fournisseur SMS) : **2FA activée** sur chaque compte de Kerane.
- Dépôts GitHub privés, protection de la branche `main` dès qu'il y a des utilisateurs (pas de push forcé, CI obligatoire).
