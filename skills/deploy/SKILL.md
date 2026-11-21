---
name: deploy
description: Mettre en production un projet de Kerane (Vercel + Convex) en toute sécurité, vérifier un déploiement, ou revenir en arrière après un problème en prod.
---

# deploy : mise en production

## 1. Contrôle avant prod (bloquant)

Depuis la racine du projet :

```
node ${CLAUDE_SKILL_DIR}/scripts/predeploy.mjs
```

Vérifie : branche `main`, arbre Git propre et à jour, `vercel.json` qui déploie Convex, typecheck, audit secu, tests, build, `pnpm audit --prod`, variables Convex prod (auth, Mobile Money si présent).

S'il échoue : corriger, ne jamais forcer. `--skip-build` seulement si le build vient d'être testé.

## 2. Changements de schéma

Si `convex/schema.ts` a changé et que la prod contient déjà des données :
- nouveau champ : `v.optional(...)` d'abord ;
- renommage ou changement de type : migration en plusieurs déploiements (ajout, recopie, suppression) ;
- jamais supprimer une table ou un champ encore lu par l'ancien front.

Convex refuse un déploiement dont le schéma ne correspond pas aux données existantes : lire l'erreur, ne pas supprimer de données pour forcer.

## 3. Déployer

```
git push
```

Vercel lance `pnpm exec convex deploy --cmd 'pnpm run build'` : backend Convex puis front.

## 4. Vérifier après déploiement

- Logs du déploiement Vercel (erreurs de build ou d'exécution).
- Dashboard Convex prod : logs des fonctions, erreurs.
- Parcours réel sur téléphone : accueil, connexion, action principale, paiement si concerné (petit montant).
- Webhook Mobile Money : un paiement test doit apparaître dans `paymentEvents`.

## 5. En cas de problème

- **Front cassé** : Vercel → Deployments → « Promote » le déploiement précédent (rollback instantané).
- **Backend cassé** : corriger et redéployer (`git revert <commit>` puis `git push` si urgent). Un rollback du front seul peut ne pas suffire si le schéma ou les fonctions Convex ont changé.
- Ne jamais modifier les données prod à la main sans sauvegarde : export via le dashboard Convex d'abord.

## Première mise en prod d'un projet

Voir l'étape 07 du skill `lance` : clé de déploiement Convex dans Vercel, secrets dans `convex env --prod`, domaine.
