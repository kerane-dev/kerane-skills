# Données personnelles

## Cadre légal au Gabon

- Loi n°001/2011 relative à la protection des données à caractère personnel, **modifiée par la loi n°025/2023 du 12 juillet 2023**.
- Autorité : **APDPVP** (Autorité pour la protection des données à caractère personnel et de la vie privée). Un traitement de données personnelles peut nécessiter une **déclaration** ou une **demande d'avis** préalable.
- Avant le lancement d'un SaaS qui collecte des données personnelles : rappeler à Kerane de vérifier les formalités auprès de l'APDPVP. Claude n'est pas juriste : il signale, il ne tranche pas.
- Si le SaaS vise d'autres pays : vérifier leurs lois (et le RGPD pour des utilisateurs en Europe).

## Minimisation

- Ne collecter que ce qui sert une fonctionnalité réelle. Pas de date de naissance, d'adresse ou de pièce d'identité « au cas où ».
- Durée de conservation définie pour chaque type de donnée ; purge automatique (cron) au-delà.

## Protection

- Isolation stricte par `accountId` (voir `acces.md`).
- Données très sensibles (pièces d'identité, santé, données bancaires) : les éviter. Si indispensable, chiffrer côté serveur avec une clé dans `convex env`, et limiter l'accès.
- Jamais de mot de passe, token, code OTP ou numéro complet dans les logs ou le journal : `mask()`.
- Fichiers privés : jamais d'URL publique permanente.

## Droits des utilisateurs

- **Accès / export** : une fonction qui exporte les données du compte connecté (journalisée `data.exported`).
- **Rectification** : modification du profil.
- **Suppression** : suppression du compte et des données liées, ou anonymisation de ce qui doit être gardé (factures, obligations comptables), journalisée `account.deleted`.

## Transparence

- Page « Politique de confidentialité » en français : données collectées, pourquoi, durée, sous-traitants (Convex, Vercel, agrégateur de paiement, fournisseur SMS/e-mail), contact.
- Consentement explicite pour tout usage marketing (e-mails, WhatsApp).

## Admin

- L'admin voit le minimum nécessaire. Masquer par défaut les numéros et e-mails dans les listes.
- Toute consultation ou exportation de données d'un client depuis l'admin est journalisée.
