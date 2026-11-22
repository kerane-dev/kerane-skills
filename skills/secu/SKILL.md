---
name: secu
description: Sécurité complète des SaaS de Kerane (backend Convex, frontend, admin) : contrôle d'accès, attaques et abus, limitation des requêtes, auth renforcée, données personnelles, secrets, scans automatiques, journal de sécurité, sauvegardes, incidents, IA, audit avant mise en ligne. Utiliser dès qu'un code touche à l'accès, l'argent, les données ou l'auth, à chaque relecture, avant chaque mise en prod, et pour tout incident.
---

# secu : sécurité complète

La sécurité n'est pas une étape à la fin : Claude l'applique **dès qu'il le faut**, sans attendre qu'on le demande.

## Quand intervenir

| Moment | Ce que fait Claude |
|--------|-------------------|
| **En écrivant du code** qui touche à l'accès, l'argent, l'auth, les fichiers, les messages, les données personnelles, l'IA | Applique la fiche concernée (tableau ci-dessous) **pendant** l'écriture |
| **À chaque commit** | Le hook bloque : `secu.mjs`, 200 lignes, design. Ne jamais contourner |
| **À chaque push** | CI `security.yml` : secrets dans tout l'historique (gitleaks), dépendances vulnérables, audit |
| **Chaque semaine** | Dependabot propose les mises à jour de sécurité ; CI de sécurité planifiée le lundi |
| **Avant une mise en prod** | Audit complet : `references/audit-prod.md` |
| **Une fois par mois** sur un projet en ligne | Audit allégé + sauvegarde + revue du journal de sécurité |
| **Incident** (clé exposée, fuite, comportement suspect) | `references/incidents.md`, immédiatement |

## Les fiches (lire celle qui correspond à la tâche)

| Fiche | Couvre |
|-------|--------|
| `references/acces.md` | Contrôle d'accès, isolation des comptes, admin, IDOR, données renvoyées |
| `references/attaques.md` | Limitation des requêtes, bruteforce, spam, injections, XSS, CSRF, SSRF, redirections, fichiers envoyés, CSP, webhooks, erreurs |
| `references/auth.md` | Better Auth renforcé : mots de passe, vérification d'e-mail, 2FA, sessions, OAuth, téléphone |
| `references/donnees.md` | Données personnelles, loi gabonaise, minimisation, chiffrement, suppression, export |
| `references/secrets-et-chaine.md` | Secrets, dépendances, chaîne d'approvisionnement, CI de sécurité, Dependabot, configuration |
| `references/incidents.md` | Journal de sécurité, alertes, sauvegardes, plan d'incident, rotation des clés |
| `references/ia.md` | Fonctionnalités IA : injection de prompt, fuite de données, coûts, sorties dangereuses |
| `references/audit-prod.md` | Grille complète avant mise en ligne (OWASP Top 10:2025) et format du rapport |

## Déjà en place dans chaque projet créé par `lance`

- **Gardes d'accès** : `requireUser`, `requireAccount`, `requireAdmin`, `requireSuperAdmin` ; admin uniquement avec e-mail vérifié.
- **Limitation des requêtes** : `rateLimit(ctx, "payment" | "message" | "invite" | "adminWrite" | "sensitive", key)` (`convex/lib/rate-limit.ts`), testée.
- **Journal de sécurité** : `logSecurityEvent()` + `mask()` (`convex/lib/security-log.ts`), lecture admin `api.security.events`, purge quotidienne à 90 jours.
- **En-têtes** (frontend et admin) : HSTS, nosniff, anti-iframe, Referrer-Policy, Permissions-Policy, COOP, CORP, **CSP en mode rapport** (`vercel.json`).
- **Secrets** : `.gitignore` (`.env*`, `*.pem`, `*.key`, `backups/`), secrets dans `convex env`, hook pre-commit.
- **CI** : `ci.yml` (check) + `security.yml` (gitleaks sur tout l'historique, `pnpm audit`, `secu.mjs`, à chaque push et chaque lundi) + `dependabot.yml`.

## Outils

```
pnpm secu                                            # audit statique du dépôt
node ${CLAUDE_SKILL_DIR}/scripts/secu.mjs --staged   # fichiers indexés (hook)
node ${CLAUDE_SKILL_DIR}/scripts/backup.mjs          # sauvegarde Convex prod dans backups/ (backend)
pnpm audit --prod                                    # dépendances vulnérables
```

### Règles de `secu.mjs`

| Règle | Niveau | Problème |
|-------|--------|----------|
| `env-tracked` | erreur | `.env` versionné |
| `secret` | erreur | clé ou token en dur |
| `no-args` | erreur | fonction Convex sans validateur |
| `db-in-action` | erreur | `ctx.db` dans une action |
| `fetch-in-query` | erreur | `fetch` dans une query ou une mutation |
| `public-secret` | erreur | secret dans une variable `VITE_` |
| `eval` | erreur | `eval` / `new Function` |
| `no-auth` | avert. | fonction publique sans garde d'accès |
| `no-rate-limit` | avert. | mutation sensible (paiement, message, invitation, inscription…) sans `rateLimit` |
| `client-amount` | avert. | montant reçu du client |
| `ssrf` | avert. | `fetch` vers une URL fournie par le client |
| `open-redirect` | avert. | redirection vers une URL venant des paramètres |
| `weak-random` | avert. | `Math.random()` dans le backend |
| `log-sensitive` | avert. | log contenant une donnée sensible |
| `filter-no-index` | avert. | `.filter()` au lieu d'un index |
| `xss` | avert. | `dangerouslySetInnerHTML` |
| `collect` | info | `.collect()` à vérifier |

Exception justifiée : `// secu-ok: <raison>` sur la ligne. Toujours écrire la raison.

L'audit est statique : il ne remplace ni la relecture (`references/acces.md`) ni l'audit avant mise en ligne.

## Règles d'or

1. **Le serveur décide** : accès, prix, rôles, limites. L'interface n'est qu'un affichage.
2. **Refuser par défaut** : une fonction est interne tant qu'elle n'a pas besoin d'être publique.
3. **Un secret exposé est un secret perdu** : le révoquer et le régénérer, même s'il a été supprimé du code.
4. **Moins de données = moins de risque** : ne collecter que ce qui sert.
5. **Tout ce qui est sensible laisse une trace** dans le journal, sans donnée personnelle en clair.
6. **Signaler clairement à Kerane** toute faille trouvée, avec sa gravité et la correction, même hors du périmètre demandé.

## Liens avec les autres skills

| Skill | Ce que secu y apporte |
|-------|----------------------|
| `saas` | sécurité appliquée pendant chaque fonctionnalité |
| `lance` | socle posé à la création : gardes, limitation, journal, en-têtes, CI de sécurité, Dependabot |
| `convex` | gardes, `rateLimit`, `logSecurityEvent`, `crypto.randomUUID()` |
| `momo` | webhooks, montants, limitation des paiements, journal |
| `webstyle` | XSS, liens, CSP, aucun secret côté navigateur |
| `tarifgabon` | quotas anti-abus dans les plans |
| `review` | grille de sécurité de la relecture |
| `commit` | hook pre-commit, secret commité par erreur |
| `deploy` | audit avant mise en ligne, CSP, sauvegarde avant migration |

## Mettre à jour l'outillage

Les scripts sources vivent dans ce skill. Après amélioration, les recopier dans les 3 dépôts des projets existants (`scripts/secu.mjs`).
