# Auth renforcée (Better Auth + Convex)

Toujours vérifier les options exactes dans la doc Better Auth (better-auth.com/docs) et labs.convex.dev/better-auth : les API évoluent.

## Configuration de base (backend)

- **Secret** : `BETTER_AUTH_SECRET` long et aléatoire, différent en dev et en prod, uniquement dans `convex env`.
- **Origines** : `trustedOrigins` = domaines du frontend et de l'admin seulement (dev et prod). Jamais `*`.
- **Cookies** : sécurisés (`useSecureCookies` en prod), `httpOnly`, `sameSite` strict ou lax.
- **Limitation intégrée** : activer le rate limit de Better Auth avec un stockage persistant (`storage: "database"`), règles plus strictes sur connexion, inscription, réinitialisation, OTP.

## Mots de passe (si e-mail + mot de passe)

- Longueur minimale 10 à 12, longueur maximale raisonnable (128).
- Refuser les mots de passe connus dans des fuites : plugin `haveIBeenPwned` de Better Auth.
- Hachage : celui de Better Auth (scrypt), ne jamais le remplacer par un maison.
- Changement de mot de passe : demander l'ancien, déconnecter les autres sessions, envoyer un e-mail d'alerte.
- Réinitialisation : lien à usage unique, court dans le temps, même message que le compte existe ou non.

## Vérification d'e-mail

- **Obligatoire** : `requireEmailVerification` activé. Les droits admin et le super-admin en dépendent (`emailVerified`).
- Vérifier que le jeton reçu par Convex contient bien `emailVerified` ; sinon adapter la config avant d'ouvrir l'admin.

## 2FA

- Plugin `twoFactor` (TOTP + codes de secours).
- **Obligatoire pour tous les admins** : la route racine de l'admin refuse un admin sans 2FA activée.
- Proposée (optionnelle) aux utilisateurs, recommandée pour les comptes owner.

## Sessions

- Durée limitée (`expiresIn`) avec renouvellement (`updateAge`) ; plus courte pour l'admin si possible.
- Écran « Appareils connectés » : liste des sessions et déconnexion d'une session ou de toutes.
- Révocation de toutes les sessions : changement de mot de passe, suspicion de vol, retrait des droits admin.

## Google (OAuth)

- Identifiants dans `convex env`, URL de retour exactes (dev et prod), aucun joker.
- Lier un compte Google à un compte existant seulement si l'e-mail Google est vérifié.

## Téléphone (code SMS ou WhatsApp)

- Codes à 6 chiffres, valides 5 à 10 minutes, 3 à 5 essais maximum, puis nouveau code.
- Limitation stricte de l'envoi par numéro **et** par IP (coût et spam).
- Numéros normalisés (`+241…`) avant tout stockage ou comparaison.
- Fournisseur d'envoi choisi avec Kerane ; clés dans `convex env`.

## Comptes

- Suppression de compte possible par l'utilisateur (données effacées ou anonymisées, voir `donnees.md`), journalisée.
- Messages d'erreur génériques à la connexion (« E-mail ou mot de passe incorrect »).
- Alerte par e-mail lors d'une connexion depuis un nouvel appareil (si le projet le justifie).

## Protection avancée (selon le projet)

Le plugin payant `sentinel` de Better Auth (fuites de mots de passe, IP suspectes, abus d'essais gratuits) : à proposer à Kerane seulement si le projet le justifie.
