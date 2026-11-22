---
name: tarifgabon
description: Analyser un SaaS de Kerane et décider comment le monétiser (gratuit, essai, freemium, abonnement, usage, commission) et à quel prix en FCFA, en étudiant la concurrence et le contexte du Gabon et de l'Afrique. Appeler dès qu'il faut fixer ou revoir un prix, un plan ou une limite.
---

# tarifgabon : stratégie de prix d'un SaaS

Ce skill est appelé **automatiquement** dès qu'un prix, un plan, un essai ou une limite doit être décidé (le skill `saas` interdit d'inventer un prix). Il peut aussi être lancé seul pour revoir les prix d'un SaaS existant.

Règle : **réfléchir avant de chiffrer.** Aucun montant n'est proposé avant d'avoir fait les étapes 1 à 4. Chaque prix proposé est justifié par une analyse, jamais « parce que c'est un prix courant ».

Kerane **décide** à la fin. Le skill propose, explique, recommande.

---

## 1. Comprendre le projet

Lire ce qui existe : description du produit, fonctionnalités prévues, `convex/schema.ts`, `convex/lib/plans.ts`, code des features. Puis écrire en quelques lignes :

- **Le problème réglé** et **la valeur créée** pour le client : temps gagné, argent gagné ou économisé, risque évité, image. Chiffrer quand c'est possible (« évite 2 h de comptes par semaine »).
- **La cible** : particuliers, indépendants, commerçants, PME, grandes entreprises, administrations, écoles…
- **Qui paie** : l'utilisateur lui-même, son patron, son entreprise, ses parents ?
- **La fréquence d'usage** : tous les jours, chaque semaine, ponctuellement, par saison.
- **Les coûts variables par client** : IA (tokens), SMS ou WhatsApp, stockage, envoi d'e-mails, hébergement. Les convertir en FCFA (1 EUR = 655,957 FCFA, parité fixe ; USD au taux du jour).
- **Les coûts d'abus possibles** : SMS, IA ou essais gratuits détournés. Les limites anti-abus (skill `secu`, `rateLimit`) font partie de la grille (quotas par plan).
- **La zone visée** : Gabon seulement, CEMAC, Afrique francophone, toute l'Afrique ?

Si une information manque et change la réponse, poser la question à Kerane (une seule fois, groupée).

---

## 2. Recherche de la concurrence (obligatoire, web)

Chercher sur le web, dans cet ordre, les solutions qui règlent le même problème :

1. **Au Gabon.**
2. **En Afrique francophone** (Cameroun, Congo, Côte d'Ivoire, Sénégal…).
3. **Dans le reste de l'Afrique** (Nigeria, Kenya, Ghana, Afrique du Sud…).
4. **À l'international** (les références du marché).
5. **L'alternative sans logiciel** : cahier, Excel, WhatsApp, un employé, un prestataire. C'est souvent le vrai concurrent.

Pour chaque solution trouvée, noter dans un tableau : nom, pays, modèle (gratuit, essai, abonnement, usage, commission), prix converti en FCFA, ce qui est inclus, moyens de paiement acceptés (Mobile Money ou carte seulement ?), source (lien).

Puis en tirer 3 à 5 constats : fourchette de prix réelle, modèle dominant, ce que les clients locaux acceptent de payer, le trou que le SaaS de Kerane peut occuper.

Ne pas inventer un concurrent ou un prix : si rien n'est trouvé, le dire.

---

## 3. Contexte local (à intégrer à chaque fois)

**Paiement**
- Gabon : Airtel Money (très majoritaire) et Moov Money. Peu de cartes bancaires dans le grand public.
- **Pas de prélèvement automatique** en Mobile Money : chaque paiement est validé par le client (push USSD + PIN). Le risque d'oubli au renouvellement est le premier ennemi.
- Autres pays visés : rechercher les opérateurs Mobile Money dominants et la devise (XAF en Afrique centrale, XOF en Afrique de l'Ouest, toutes deux à parité fixe avec l'euro ; les autres devises varient).

**Pouvoir d'achat** (à revérifier par recherche, les chiffres bougent et les sources divergent)
- Gabon : revenu minimum de l'ordre de 150 000 FCFA par mois, revenu médian faible par rapport au revenu moyen. Clientèle grand public très sensible au prix.
- Salaires **en fin de mois** : encaissements concentrés du 25 au 5.
- Paiements fréquents **par un tiers** (patron, parent).

**Frais d'encaissement** (ordres de grandeur, à confirmer avec l'agrégateur choisi)
- Agrégateur : environ 2,5 à 3,5 % + environ 100 FCFA par transaction.
- Retrait vers la banque : environ 1 à 2,5 % + 500 à 1 000 FCFA par retrait.
- Plafonds wallet : de l'ordre de 1 à 1,5 M FCFA par jour.
- Fiscalité : TVA (18 %, à vérifier), redevance sur les transactions électroniques, accise télécoms : vérifier les règles en vigueur.

Chaque chiffre utilisé est marqué **confirmé** (source officielle ou agrégateur) ou **estimé**.

---

## 4. Choisir le modèle de monétisation

Évaluer **chaque** modèle pour ce projet, avec ses avantages et ses risques ici :

| Modèle | Quand ça marche | Risque |
|--------|-----------------|--------|
| **Gratuit total** (financé autrement) | adoption d'abord, revenus via pubs, partenariats ou autre produit | aucun revenu direct |
| **Freemium** (plan gratuit limité + payant) | usage fréquent, coût par utilisateur gratuit quasi nul, effet bouche-à-oreille | trop de gratuits, peu de conversion |
| **Essai gratuit** (7, 14 ou 30 jours) | la valeur se voit vite, produit pro | client qui oublie de payer à la fin |
| **Abonnement** (mensuel, trimestriel, annuel) | usage régulier, valeur continue | oubli de renouvellement (Mobile Money) |
| **Paiement à l'usage / crédits** (packs prépayés) | usage irrégulier, coûts variables forts (IA, SMS) | revenus moins prévisibles |
| **Commission** sur les transactions du client | le SaaS fait passer de l'argent (ventes, réservations) | dépend du volume du client |
| **Paiement unique** (licence, accès à vie) | outil ponctuel | pas de revenu récurrent |
| **Sur devis** (B2B, administrations) | gros clients, besoins sur mesure | cycle de vente long |

Les modèles se combinent (ex. freemium + crédits, essai + abonnement trimestriel).

Proposer **2 ou 3 stratégies** complètes, chacune avec : modèle, plans, prix, ce qu'on gagne, ce qu'on risque. Puis **recommander une stratégie** et dire pourquoi en 2 ou 3 phrases.

---

## 5. Calculs (toujours en exécutant le code)

```python
def net(P, pct=0.03, fixe=100, tva=0.18, assujetti=True,
        redevance=0.0, cash_pct=0.015, cash_fixe=750, ventes_par_retrait=20):
    tva_c = P * tva / (1 + tva) if assujetti else 0
    frais = P * pct + fixe
    red = P * redevance
    avant = P - frais - tva_c - red
    cash = avant * cash_pct + cash_fixe / ventes_par_retrait
    final = avant - cash
    ht = P - tva_c
    return round(final), round((ht - final) / ht * 100, 1)

for P in [1000, 2500, 5000, 10000, 25000, 50000, 150000]:
    print(P, *net(P))
```

- **Prix plancher** : les frais restent sous 5 %. En pratique, éviter tout paiement sous 2 000 à 3 000 FCFA (le fixe par transaction écrase les petits montants).
- **Marge brute** = net encaissé − coût variable de la période. Cible : 70 % ou plus par plan payant.
- **Coût d'un utilisateur gratuit** : s'il n'est pas quasi nul, le freemium doit être plafonné.
- **Seuil de rentabilité** = coûts fixes mensuels / marge brute mensuelle moyenne, sur 2 ou 3 scénarios de répartition entre plans.

---

## 6. Règles de grille

- **3 plans payants maximum** (+ gratuit ou essai). Le plan du milieu est celui qu'on veut vendre.
- Plans différenciés par une **métrique de valeur** liée au business du client (ventes, factures, employés, points de vente, clients gérés), pas par des fonctions techniques.
- Plan « Entreprise / sur devis » si de gros clients dépassent les plafonds Mobile Money.
- Prix **en FCFA TTC**, ronds, faciles à taper : multiples de 500 ou 1 000.
- Cycles : mensuel, trimestriel, annuel, avec réduction pour les cycles longs (à justifier). Pousser le trimestriel et l'annuel pour limiter les oublis.
- Si d'autres pays sont visés : prix par devise, adaptés au pouvoir d'achat de chaque pays, pas une simple conversion.

## 7. Renouvellement (dans chaque proposition d'abonnement)

Rappels avant échéance (J−7, J−3, J−1, J0) avec lien de paiement direct, période de grâce, échéance proche de la fin du mois, paiement anticipé possible, paiement par un tiers, activation uniquement sur confirmation de l'agrégateur (skill `momo`).

---

## 8. Livrable

1. **Le projet en 5 lignes** (étape 1).
2. **Tableau de la concurrence** avec sources (étape 2) et constats.
3. **Hypothèses** de frais et de contexte, marquées confirmé ou estimé.
4. **2 ou 3 stratégies** comparées, puis **la recommandation**.
5. **Grille recommandée** : plans, prix, cycles, limites, essai.
6. **Tableau des marges** calculé par code, prix plancher, seuil de rentabilité.
7. **Risques** et points à vérifier.
8. **Plan de test** : quoi mesurer sur 60 à 90 jours (conversion essai vers payant, renouvellement, plan le plus choisi) et quand revoir les prix.
9. Après validation de Kerane : le bloc `PLANS` prêt pour `convex/lib/plans.ts`.

## 9. Pièges

Donner des prix sans analyse. Copier un prix en dollars ou en euros sans l'adapter. Oublier le fixe par transaction et le retrait vers la banque. Faire du freemium quand chaque utilisateur gratuit coûte cher (IA, SMS). Mensuel uniquement. Prix non ronds. Prendre les frais d'un article de blog pour définitifs. Inventer un concurrent.
