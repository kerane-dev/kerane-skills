# Audit avant mise en ligne

À faire avant la **première** mise en prod, puis avant toute mise en prod qui touche à l'accès, l'auth, l'argent ou les données. Version allégée une fois par mois sur un projet en ligne.

## 1. Automatique (dans chaque dépôt)

- `pnpm check` (typecheck, 200 lignes, secu, design, tests) : vert.
- `pnpm audit --prod` : aucune vulnérabilité haute ou critique.
- CI `security.yml` : verte (gitleaks sur tout l'historique).

## 2. Grille OWASP Top 10:2025

| Catégorie | À vérifier |
|-----------|-----------|
| **A01 Contrôle d'accès** | chaque fonction publique a sa garde sur le bon id ; tests « autre compte » partout ; admin en `requireAdmin` ; aucune donnée en trop renvoyée (`acces.md`) |
| **A02 Mauvaise configuration** | dev et prod séparés ; CSP testée puis activée ; `trustedOrigins` stricts ; aucune route de debug ; 2FA sur tous les dashboards |
| **A03 Chaîne d'approvisionnement** | lockfile commité ; Dependabot actif ; aucune dépendance inutile ou douteuse |
| **A04 Cryptographie** | HTTPS partout (HSTS) ; secrets forts et distincts dev/prod ; `crypto.randomUUID()` pour les références ; données très sensibles chiffrées ou absentes |
| **A05 Injection** | `args` validés avec bornes ; aucun HTML utilisateur non assaini ; liens `https:` seulement ; pas d'`eval` |
| **A06 Conception** | limites de plan côté serveur ; prix côté serveur ; actions irréversibles confirmées et réservées au bon rôle ; limitation sur toutes les mutations coûteuses |
| **A07 Authentification** | vérification d'e-mail ; mots de passe robustes et non compromis ; limitation Better Auth ; 2FA admin ; sessions révocables (`auth.md`) |
| **A08 Intégrité** | webhooks signés et idempotents ; CI qui bloque ; branche `main` protégée |
| **A09 Journalisation** | `securityEvents` alimenté pour admin, paiements, suppressions ; aucune donnée personnelle en clair ; sauvegarde récente hors du PC |
| **A10 Erreurs** | messages sans détail interne ; refus en cas de doute ; pas d'état à moitié écrit |

## 3. Données et conformité

- Politique de confidentialité en ligne ; suppression et export du compte possibles.
- Formalités APDPVP vérifiées par Kerane si données personnelles (`donnees.md`).

## 4. Tests manuels (navigateur, mobile d'abord)

- Changer un id dans l'URL ou dans une requête → refus.
- Se connecter avec un compte non admin sur l'admin → refus.
- Envoyer 10 demandes de paiement d'affilée → limitation.
- Webhook avec mauvais secret → 401 et événement dans le journal.
- Formulaire avec `<script>` ou un lien `javascript:` → affiché comme texte ou refusé.

## Format du rapport

```
## Audit sécurité : <projet>, <date>
Verdict : ✅ prêt  |  ⚠️ prêt avec réserves  |  ⛔ pas de mise en ligne

### ⛔ Critique (bloquant)
- <dépôt>/<fichier>:<ligne> — faille — impact — correction

### ⚠️ Important
### 💡 Recommandé

### Automatique
backend : check ✔/✖ audit ✔/✖ gitleaks ✔/✖
frontend : check ✔/✖ audit ✔/✖ gitleaks ✔/✖
admin : check ✔/✖ audit ✔/✖ gitleaks ✔/✖
```

Être direct : pas de remplissage. Toute faille critique est signalée à Kerane immédiatement, même au milieu d'une autre tâche.
