---
name: deploy
description: Mettre en production un SaaS de Kerane (backend Convex, frontend et admin sur Vercel) dans le bon ordre et en sécurité, vérifier un déploiement, ou revenir en arrière après un problème en prod.
---

# deploy : mise en production (3 dépôts)

## L'ordre (toujours)

1. **`<nom>-backend`** d'abord : le frontend et l'admin dépendent de ses fonctions.
2. **`pnpm sync-api`** dans le backend, puis commit de `src/convex/api.ts` dans le frontend et l'admin.
3. **`<nom>-frontend`** et **`<nom>-admin`**.

Un changement qui ne touche qu'une interface se déploie seul. Un changement de fonction Convex **qui casse l'ancien appel** (argument renommé, fonction supprimée) : garder l'ancienne version le temps que le frontend et l'admin soient en ligne, puis la retirer.

## 1. Contrôle avant prod (bloquant), dans chaque dépôt à déployer

```
node ${CLAUDE_SKILL_DIR}/scripts/predeploy.mjs
```

- **Partout** : branche `main`, arbre Git propre et à jour, `pnpm check` (typecheck, 200 lignes, sécurité, design, tests), `pnpm audit --prod`.
- **Backend** : CI qui déploie Convex, variables Convex prod (`BETTER_AUTH_SECRET`, `SITE_URL`, `ADMIN_URL`, `SUPER_ADMIN_EMAILS`, et `MOMO_*` si paiements), plans présents si paiements actifs.
- **Frontend / admin** : build, `src/convex/api.ts` synchronisé, CSP (avertit tant qu'elle est en mode rapport).

Avant la **première** mise en prod, et pour tout changement qui touche à l'accès, l'auth, l'argent ou les données : audit complet du skill `secu` (`references/audit-prod.md`). Sauvegarde Convex avant toute migration de schéma (`secu/scripts/backup.mjs`).

S'il échoue : corriger, ne jamais forcer.

## 2. Schéma Convex

Si `convex/schema.ts` change et que la prod contient des données :
- nouveau champ en `v.optional(...)` d'abord ;
- renommage ou changement de type : migration en plusieurs déploiements (ajout, recopie, suppression) ;
- ne jamais supprimer un champ encore lu par une interface en ligne.

Convex refuse un schéma incompatible avec les données : lire l'erreur, ne pas supprimer de données pour forcer.

## 3. Déployer

```
git push
```

- Backend : la CI GitHub lance `pnpm check` puis `pnpm exec convex deploy` (secret `CONVEX_DEPLOY_KEY`).
- Frontend et admin : Vercel déploie à chaque push sur `main`.

## 4. Vérifier

- Backend : onglet Actions GitHub (CI verte), logs du dashboard Convex prod.
- Frontend et admin : logs du déploiement Vercel.
- Parcours réel sur téléphone : accueil, connexion, action principale, paiement si concerné (petit montant).
- Admin : connexion du super-admin, liste des admins.
- Webhook Mobile Money : un paiement test apparaît dans `paymentEvents`.

## 5. En cas de problème

- **Interface cassée** : Vercel → Deployments → « Promote » le déploiement précédent.
- **Backend cassé** : `git revert <commit>` puis `git push` (la CI redéploie). Revenir en arrière sur une interface ne suffit pas si les fonctions Convex ont changé.
- Données prod : jamais de modification à la main sans export préalable (dashboard Convex).

## Première mise en ligne

Étape 07 du skill `lance` : clé de déploiement Convex dans les secrets GitHub du backend, secrets Convex prod, variables `VITE_CONVEX_URL` / `VITE_CONVEX_SITE_URL` dans Vercel, domaines `app.` et `admin.`.
