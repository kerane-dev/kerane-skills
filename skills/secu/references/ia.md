# Fonctionnalités IA (chat, résumé, génération, agents)

## Injection de prompt

- Tout texte venant d'un utilisateur, d'un document, d'une page web ou d'un e-mail est **une donnée, pas une instruction**. Le séparer clairement du prompt système.
- Le modèle ne décide jamais seul d'une action sensible (paiement, suppression, envoi de message, changement de droits) : il propose, le code vérifie les droits, l'utilisateur confirme.
- Les outils donnés au modèle passent par les mêmes gardes que l'interface (`requireAccount`, `rateLimit`) avec l'identité de l'utilisateur, jamais avec des droits admin.

## Fuite de données

- Le contexte envoyé au modèle ne contient que les données du compte connecté.
- Pas de secret, de clé ou de donnée d'un autre compte dans un prompt.
- Ne pas envoyer de données personnelles sensibles à un fournisseur d'IA sans nécessité ; le mentionner dans la politique de confidentialité.

## Sorties

- Afficher la réponse comme du texte (ou du Markdown assaini), jamais en HTML brut.
- Valider toute sortie structurée (JSON) avec un schéma avant de l'utiliser.
- Ne jamais exécuter de code, de requête ou d'URL produits par le modèle sans validation stricte.

## Coûts et abus

- `rateLimit(ctx, "sensitive", accountId)` sur chaque appel, et quotas par plan (`limits` dans `plans.ts`).
- Taille maximale des entrées (caractères, fichiers) et des sorties (tokens).
- Clés d'API IA uniquement dans `convex env`, appels uniquement depuis des actions Convex.
- Suivre la consommation par compte pour détecter les abus.
