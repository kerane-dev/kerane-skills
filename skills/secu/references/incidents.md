# Suivi, sauvegardes et incidents (OWASP A09)

## Journal de sécurité (`securityEvents`)

Journaliser avec `logSecurityEvent(ctx, { type, actor, accountId, details })` (ou `internal.security.log` depuis une action / httpAction) :
- `admin.added`, `admin.removed` (déjà en place) ;
- `payment.success`, `payment.webhook_rejected` (en place avec `momo`) ;
- `access.denied` sur les fonctions admin ;
- `account.deleted`, `data.exported`, changement de rôle, changement de plan manuel, remboursement.

Jamais de donnée personnelle en clair dans `details` : `mask()`.

Une mutation qui lève une erreur annule aussi son écriture dans le journal : pour tracer un refus, journaliser depuis une action ou en amont.

## Écran admin « Sécurité »

Dans `<nom>-admin` : liste de `api.security.events` filtrable par type. Le super-admin le consulte au moins une fois par semaine sur un projet en ligne.

## Alertes

- Webhooks rejetés en série, pics de `RATE_LIMITED`, ajout d'admin : prévenir Kerane (e-mail ou WhatsApp depuis une action, avec limitation) quand le projet a des utilisateurs.
- Erreurs en prod : logs du dashboard Convex et de Vercel ; un outil de suivi d'erreurs peut être proposé à Kerane si le projet le justifie.

## Sauvegardes

```
node <arsenal>/skills/secu/scripts/backup.mjs        # dans <nom>-backend : export Convex prod → backups/
```

- Au minimum **une fois par semaine** et **avant chaque migration de schéma**.
- Copier l'export **hors du PC** (disque externe, stockage chiffré). Jamais dans Git.
- Tester une restauration de temps en temps sur un déploiement de dev (`pnpm exec convex import`).

## Plan d'incident

### Clé ou secret exposé (commit, capture, message)
1. **Révoquer et régénérer** immédiatement chez le fournisseur (Convex deploy key, Better Auth secret, agrégateur, SMS, Google…).
2. Mettre la nouvelle valeur dans `convex env --prod` (ou GitHub / Vercel selon le cas).
3. Si `BETTER_AUTH_SECRET` : toutes les sessions sont invalidées, prévenir les utilisateurs.
4. Retirer le secret du dépôt ; s'il est dans l'historique, il est déjà compromis (l'étape 1 est la vraie protection).
5. Vérifier le journal et les logs fournisseur sur la période d'exposition.

### Compte admin compromis
1. Retirer l'e-mail de `SUPER_ADMIN_EMAILS` ou de la table `admins`.
2. Révoquer toutes ses sessions, changer son mot de passe, réactiver sa 2FA.
3. Revoir `securityEvents` depuis la date suspecte.

### Fuite de données
1. Couper l'accès fautif (corriger la fonction, déployer).
2. Mesurer : quelles données, combien de comptes, depuis quand (journal, logs).
3. Prévenir Kerane immédiatement ; selon la loi gabonaise, l'APDPVP et les personnes concernées peuvent devoir être informées : Kerane décide avec un conseil juridique.
4. Écrire un compte rendu court : cause, impact, correction, prévention.

### Abus ou attaque en cours
1. Durcir les `LIMITS` concernées et déployer.
2. Bloquer les comptes fautifs (statut suspendu) depuis l'admin.
3. Journaliser et surveiller.
