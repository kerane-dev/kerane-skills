---
name: momo
description: Intégrer le paiement Mobile Money au Gabon (Airtel Money, Moov Money) via un agrégateur (SingPay, PVit, E-Billing, pawaPay...) dans un SaaS Convex : paiements, webhooks, abonnements, renouvellements.
---

# momo : paiement Mobile Money

Pour fixer les prix : skill `tarifgabon`. Pour les règles backend : skill `convex`.

## Poser le module

Dans un projet créé avec `lance` :

```
node ${CLAUDE_SKILL_DIR}/scripts/add.mjs .
```

Ajoute sans rien écraser :
- `convex/payments.ts` : création, statut temps réel, historique, confirmation idempotente, cron de rattrapage
- `convex/payments/provider.ts` : interface commune + sélection par `MOMO_PROVIDER`
- `convex/payments/providers/example.ts` : adaptateur modèle à copier
- `convex/http.momo.ts` et `convex/crons.momo.ts` : **à fusionner** dans `http.ts` / `crons.ts` (ou à renommer s'ils n'existent pas)
- `convex/payments.test.ts` : montant serveur, double callback, accès d'un autre utilisateur

Le schéma (`payments`, `paymentEvents`, `subscriptions`) et `lib/plans.ts` viennent déjà de `lance`.

## Écrire l'adaptateur de l'agrégateur

1. Obtenir la **doc API officielle** de l'agrégateur choisi (initiation, callback, signature, statut, sandbox). Si elle n'est pas fournie, la demander à Kerane. **Ne jamais inventer un format de payload.**
2. Copier `providers/example.ts` en `providers/<nom>.ts`, remplacer chaque `TODO`.
3. Déclarer l'adaptateur dans `getProvider()`.
4. Secrets : `pnpm exec convex env set MOMO_PROVIDER <nom>`, `MOMO_SECRET`, `MOMO_WEBHOOK_SECRET`.
5. URL de webhook à déclarer chez l'agrégateur : `https://<deployment>.convex.site/payments/webhook`.
6. Tester en sandbox, puis en prod avec un petit montant réel.

## Le flux

1. `payments.create` (client) : `requireMember` owner/admin, **montant calculé par `priceFor()`**, paiement `pending`, planification de `initiate`.
2. `initiate` (action interne) : push USSD via l'agrégateur, stocke `providerRef`.
3. L'écran s'abonne à `payments.status` : « Validez le paiement sur votre téléphone avec votre code PIN » + compte à rebours, puis succès ou échec **automatiquement** (temps réel Convex).
4. Webhook → `fromWebhook` → `settlePayment` **idempotent** : un callback en double ne fait rien, l'abonnement est prolongé depuis la fin actuelle s'il est encore actif.
5. Cron toutes les 5 min : vérifie les paiements bloqués auprès de l'agrégateur, expire les trop vieux.

**Jamais** activer un plan depuis la page de retour ou une info envoyée par le client.

## Interface de paiement

- Deux gros boutons : Airtel Money, Moov Money. Champ numéro (accepte `077…`, `+241…`, espaces). Récap du montant via `formatFCFA`.
- Écran d'attente avec consigne claire et compte à rebours.
- Erreurs lisibles : délai dépassé, refusé, solde insuffisant, avec « Réessayer ».
- Numéro payeur libre : un tiers (patron, parent) peut payer.
- Historique (`payments.history`) dans les paramètres de l'organisation.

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

## Réconciliation

Chaque webhook est gardé dans `paymentEvents`. Prévoir une vue admin des paiements par statut et par jour pour comparer avec le relevé de l'agrégateur.
