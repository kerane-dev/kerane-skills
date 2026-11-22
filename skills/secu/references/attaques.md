# Attaques et abus

## Limitation des requêtes (`convex/lib/rate-limit.ts`)

`await rateLimit(ctx, "<limite>", <clé>)` en tête de toute mutation qui :
- déclenche un paiement (`payment`, clé = accountId) ;
- envoie un SMS, WhatsApp ou e-mail (`message`, clé = accountId ou numéro normalisé) ;
- envoie une invitation (`invite`) ;
- écrit depuis l'admin (`adminWrite`, clé = identity.subject) ;
- crée beaucoup de données ou coûte de l'argent (IA, export) (`sensitive`).

Ajuster les valeurs de `LIMITS` au projet. Côté interface : afficher le message `RATE_LIMITED` et désactiver le bouton pendant `retryAfter`.

Les routes d'auth sont limitées par Better Auth lui-même (voir `auth.md`). Trafic très élevé : composant `@convex-dev/rate-limiter`.

## Bruteforce et spam

- Connexion, code OTP, réinitialisation : limitation Better Auth + messages identiques que le compte existe ou non.
- Formulaires publics (contact, inscription liste d'attente) : limitation + champ piège invisible (honeypot) ; captcha seulement si l'abus est réel.
- Codes à usage unique : courts dans le temps (5 à 10 min), nombre d'essais limité, invalidés après usage.

## Injections et XSS

- Convex n'a pas de SQL : pas d'injection SQL, mais **valider chaque argument** (`v.*`) et ses bornes (longueur, format, valeurs permises).
- React échappe le texte : **jamais** `dangerouslySetInnerHTML` avec un contenu utilisateur. Markdown ou HTML utilisateur : bibliothèque d'assainissement (ex. DOMPurify) avec liste blanche.
- Liens fournis par l'utilisateur : n'accepter que `https:` (refuser `javascript:`, `data:`).
- Jamais `eval`, `new Function`, `setTimeout(string)`.

## CSRF, redirections, SSRF

- CSRF : Better Auth vérifie l'origine ; garder `trustedOrigins` limité aux domaines du frontend et de l'admin.
- Redirection après connexion (`?next=`) : n'accepter qu'un chemin interne commençant par `/` (et pas `//`).
- SSRF : une action qui appelle une URL fournie par l'utilisateur vérifie l'hôte contre une liste autorisée et refuse les IP privées.

## Fichiers envoyés

- Upload via `ctx.storage.generateUploadUrl()` dans une mutation **protégée** (garde + `rateLimit`).
- Après l'envoi, une mutation vérifie le fichier (`ctx.storage.getMetadata` / `ctx.db.system.get(storageId)`) : **type MIME autorisé** (liste blanche), **taille maximale**, puis le rattache à l'`accountId`.
- Refuser SVG et HTML envoyés par les utilisateurs (scripts possibles). Images : JPEG, PNG, WebP.
- URL des fichiers : servies seulement aux personnes autorisées (pas d'URL publique pour des documents privés).

## En-têtes et CSP (`vercel.json`)

- En place : HSTS, nosniff, anti-iframe (`X-Frame-Options: DENY`, `frame-ancestors 'none'`), Referrer-Policy, Permissions-Policy, COOP, CORP.
- **CSP livrée en `Report-Only`** : elle signale sans bloquer. Tester l'app (console du navigateur), ajouter les domaines réellement utilisés (polices, images, analytics, agrégateur), puis renommer l'en-tête en `Content-Security-Policy` pour l'activer.
- Si TanStack Start injecte des scripts en ligne, utiliser un nonce ou un hash plutôt que `'unsafe-inline'` dans `script-src`.

## Webhooks

- Secret ou signature vérifiés à temps constant (`safeEqual`), sinon 401 + `security.log`.
- Traitement **idempotent** (un même événement rejoué ne fait rien).
- Ne jamais faire confiance au montant du webhook : comparer au montant enregistré.
- Répondre vite (200) et traiter le reste en interne.

## Erreurs (OWASP A10)

- Jamais de trace technique ni de détail interne dans les messages affichés.
- Une erreur ne laisse jamais un état à moitié écrit : regrouper les écritures liées dans une seule mutation.
- En cas de doute (service externe injoignable, statut inconnu) : **refuser** plutôt qu'accorder.
