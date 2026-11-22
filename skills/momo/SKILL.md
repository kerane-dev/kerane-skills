---
name: momo
description: Intégrer le paiement Mobile Money au Gabon (Airtel Money, Moov Money) via un agrégateur (SingPay, PVit, E-Billing, pawaPay...) dans un SaaS Convex : paiements, webhooks, abonnements, renouvellements.
---

# momo : paiement Mobile Money

Pour fixer les prix : skill `tarifgabon`. Pour les règles backend : skill `convex`.

## Poser le module

Dans le dépôt **`<nom>-backend`** (créé avec `lance`) :

```
node ${CLAUDE_SKILL_DIR}/scripts/add.mjs .
```

Ajoute sans rien écraser, et fonctionne avec les deux modèles de comptes (`accountId` + `requireAccount`) :
- `convex/lib/momo-tables.ts` : tables `subscriptions`, `payments`, `paymentEvents`, **branchées automatiquement** dans `schema.ts` (`...momoTables`)
- `convex/payments.ts` : création, statut temps réel, historique, confirmation idempotente, cron de rattrapage
- `convex/payments/provider.ts` + `providers/example.ts` : interface commune et adaptateur modèle
- `convex/http.ts` et `convex/crons.ts` (ou `*.momo.ts` à fusionner s'ils existent déjà)
- `convex/payments.test.ts` : 8 tests (montant serveur, visiteur, autre compte, plan inconnu, numéro invalide, succès, double callback, échec)

Modèle organisations : dans `payments.create`, passer `["owner", "admin"]` à `requireAccount` si seuls eux peuvent payer, et adapter `setup()` du test (créer l'organisation d'abord).

Les plans doivent exister dans `convex/lib/plans.ts` (skill `tarifgabon`) avant le premier vrai paiement.

Après la pose : `pnpm check`, puis **`pnpm sync-api`** pour que le frontend voie `api.payments.*`.

## Écrire l'adaptateur de l'agrégateur

1. Obtenir la **doc API officielle** de l'agrégateur choisi (initiation, callback, signature, statut, sandbox). Si elle n'est pas fournie, la demander à Kerane. **Ne jamais inventer un format de payload.**
2. Copier `providers/example.ts` en `providers/<nom>.ts`, remplacer chaque `TODO`.
3. Déclarer l'adaptateur dans `getProvider()`.
4. Secrets : `pnpm exec convex env set MOMO_PROVIDER <nom>`, `MOMO_SECRET`, `MOMO_WEBHOOK_SECRET`.
5. URL de webhook à déclarer chez l'agrégateur : `https://<deployment>.convex.site/payments/webhook`.
6. Tester en sandbox, puis en prod avec un petit montant réel.

## Le flux

1. `payments.create` (client) : `requireAccount`, **`rateLimit("payment")`** (5 demandes par 10 min et par compte), **montant calculé par `priceFor()`** depuis les plans validés, paiement `pending`, planification de `initiate`.
2. `initiate` (action interne) : push USSD via l'agrégateur, stocke `providerRef`.
3. L'écran s'abonne à `payments.status` : « Validez le paiement sur votre téléphone avec votre code PIN » + compte à rebours, puis succès ou échec **automatiquement** (temps réel Convex).
4. Webhook rejeté (mauvais secret) → 401 + `payment.webhook_rejected` dans le journal de sécurité. Webhook valide → `fromWebhook` → `settlePayment` **idempotent** (succès journalisé `payment.success`) : un callback en double ne fait rien, l'abonnement est prolongé depuis la fin actuelle s'il est encore actif.
5. Cron toutes les 5 min : vérifie les paiements bloqués auprès de l'agrégateur, expire les trop vieux.

**Jamais** activer un plan depuis la page de retour ou une info envoyée par le client.

## Interface de paiement

- Deux gros boutons : Airtel Money, Moov Money. Champ numéro (accepte `077…`, `+241…`, espaces). Récap du montant via `formatFCFA`.
- Écran d'attente avec consigne claire et compte à rebours.
- Erreurs lisibles : délai dépassé, refusé, solde insuffisant, avec « Réessayer ».
- Numéro payeur libre : un tiers (patron, parent) peut payer.
- Historique (`payments.history`) dans les paramètres du compte.
- Interface dans `<nom>-frontend/src/features/billing/` (skill `webstyle`), suivi des paiements dans `<nom>-admin` via des fonctions `convex/admin/payments.ts` protégées par `requireAdmin`.

## Renouvellement (pas de prélèvement automatique en Mobile Money)

À ajouter dans `convex/billing.ts`, branché sur les crons commentés de `crons.momo.ts` :
- **Rappels** J−7, J−3, J−1, J0 (WhatsApp, SMS ou e-mail) avec lien de paiement direct.
- **Période de grâce** de 3 à 7 jours (`status: "grace"`), puis `expired` : accès restreint, données conservées.
- Échéance proche de la fin du mois quand c'est possible.
- Paiement anticipé possible à tout moment (prolonge depuis la fin actuelle).

## Points à vérifier pour chaque agrégateur

- Couverture réelle Airtel **et** Moov au Gabon.
- Délai d'expiration d'un push USSD (ajuster `PENDING_TIMEOUT_MS`).
- Format exact des numéros attendu (avec ou sans `241`, avec ou sans `0`).
- Plafonds par transaction.
- Délai et frais de reversement.

## Sécurité

Règles du skill `secu` qui s'appliquent ici : webhooks signés et idempotents, montant jamais pris du webhook ni du client, limitation des demandes de paiement, journal des succès et des rejets, numéros masqués (`mask()`) dans les logs (`references/attaques.md`, `references/incidents.md`). Clés de l'agrégateur uniquement dans `convex env`, jamais commitées.

## Réconciliation

Chaque webhook est gardé dans `paymentEvents`. Prévoir une vue admin des paiements par statut et par jour pour comparer avec le relevé de l'agrégateur.
