# Contrôle d'accès (OWASP A01 : risque n°1)

## Règles

- Chaque fonction publique commence par une garde : `requireUser`, `requireAccount`, `requireAdmin` ou `requireSuperAdmin`.
- **Charger d'abord, vérifier ensuite** : `const doc = await ctx.db.get(id); await requireAccount(ctx, doc.accountId)`. Ne jamais vérifier un `accountId` envoyé par le client à la place de celui du document.
- **IDOR** (accès par id deviné) : toute fonction qui reçoit un id de document vérifie l'appartenance de CE document.
- **Listes** : toujours filtrées par index sur l'`accountId` du compte connecté, jamais une table entière.
- **Rôles** (modèle organisations) : actions destructrices ou financières réservées à `owner` / `admin` via `requireAccount(ctx, id, ["owner", "admin"])`.
- **Admin** : fonctions dans `convex/admin/`, `requireAdmin` en tête. Les actions irréversibles (supprimer un compte, changer des droits, rembourser) exigent `requireSuperAdmin` et sont journalisées.
- **Élévation de droits** : un utilisateur ne peut jamais modifier son propre rôle, son plan, ses limites ou son statut d'admin.
- **Données renvoyées** : ne renvoyer que les champs affichés. Retirer `providerRef`, données internes, e-mails d'autres utilisateurs, champs techniques.
- **Fonctions internes** : `internalQuery` / `internalMutation` / `internalAction` pour tout ce qui n'est pas appelé par l'interface.
- **Erreurs** : message générique (« Accès refusé »), jamais d'information sur l'existence d'une ressource d'un autre compte.

## Tests obligatoires (chaque fonction)

- non connecté → refusé ;
- autre compte → refusé ;
- rôle insuffisant → refusé ;
- non-admin sur une fonction `admin/` → refusé ;
- e-mail non vérifié → aucun droit admin.

## Pièges fréquents

- Garde présente mais sur le mauvais id (celui des `args` au lieu de celui du document).
- Query « pratique » ajoutée pour l'admin mais laissée publique sans `requireAdmin`.
- Pagination qui renvoie des documents d'autres comptes faute d'index sur `accountId`.
- Champ `role` ou `planId` accepté dans les `args` d'une mutation de mise à jour du profil.
