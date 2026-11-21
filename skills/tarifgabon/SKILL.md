---
name: tarifgabon
description: Définir ou revoir la grille tarifaire d'un SaaS vendu au Gabon et encaissé en FCFA via un agrégateur Mobile Money (Airtel Money, Moov Money) : plans, prix, marges, renouvellement.
---

# tarifgabon : pricing d'un SaaS au Gabon

Produit une grille tarifaire **défendable chiffre par chiffre** pour un SaaS payé en FCFA par Mobile Money via un agrégateur. Les prix retenus vont ensuite dans `convex/lib/plans.ts` (skill `saas`), l'encaissement suit le skill `momo`.

## 1. Réalités du marché (avant de chiffrer)

**Opérateurs** : Airtel Money (très majoritaire) et Moov Money. Vérifier que l'agrégateur couvre les deux.

**Pas de prélèvement automatique** : chaque paiement est validé par le client (push USSD + PIN). Le churn involontaire (oubli) est le premier ennemi : le pricing se pense avec le renouvellement.

**Pouvoir d'achat** : revenu minimum de l'ordre de 150 000 FCFA/mois (chiffre à vérifier, les sources divergent). Clientèle B2C très sensible au prix. Salaires **en fin de mois** : encaissements concentrés du 25 au 5. Paiements fréquents **par un tiers** (patron, parent).

**Frais (ordres de grandeur, à confirmer avec l'agrégateur)** :
- agrégateur : ~2,5 à 3,5 % + ~100 FCFA fixe par transaction ;
- intégration directe opérateur : ~1,5 à 2 %, mais dev long et coûteux, rentable au-delà de ~1,5 M FCFA de CA/mois ;
- cash-out vers la banque : ~1 à 2,5 % + 500 à 1 000 FCFA par retrait (regrouper les retraits) ;
- offres de démarrage possibles (ex. SingPay annonçait 0 frais sous un seuil) : demander la grille actuelle.

**Fiscalité** : TVA (18 %, à vérifier), redevance sur transactions électroniques (0,5 % en LF 2025, à vérifier si répercutée), accise 5 % sur les télécoms depuis 2026.

**Plafonds wallet** : de l'ordre de 1 à 1,5 M FCFA par jour. Un gros plan annuel B2B peut les dépasser.

Chaque chiffre utilisé est marqué **confirmé** (source officielle) ou **estimé**.

## 2. À savoir (ou à supposer en le disant)

1. Produit et valeur mesurable (temps gagné, CA, conformité).
2. Cible : B2C, indépendants/TPE, PME, grandes entreprises.
3. Agrégateur et sa grille réelle.
4. Coûts variables par client (hébergement, SMS/WhatsApp, IA, stockage), en FCFA (1 EUR = 655,957 FCFA).
5. Coûts fixes mensuels.
6. Concurrence, y compris l'alternative « cahier / Excel / WhatsApp ».
7. Objectif : volume, rentabilité rapide, prise de marché.

## 3. Calcul (toujours en exécutant le code)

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

- **Prix plancher** : frais effectifs sous 5 %. En pratique, éviter tout paiement sous ~2 000 à 3 000 FCFA.
- **Marge brute** = net final − coût variable de la période. Cible ≥ 70 % par plan payant.
- **Seuil de rentabilité** = coûts fixes / marge brute mensuelle moyenne, sur 2 ou 3 mix de plans.

## 4. Grille

- **3 plans payants maximum** (+ gratuit ou essai). Le plan du milieu est celui qu'on veut vendre.
- Plans différenciés par une **métrique de valeur** du client (ventes, factures, points de vente, employés).
- Plan « Entreprise / sur devis » pour le B2B au-delà des plafonds wallet (virement).
- Prix **en FCFA TTC**, ronds, faciles à taper : multiples de 500 ou 1 000. Pas de 4 990.
- Cycles **mensuel, trimestriel (−10 %), annuel (−15 à −20 %)**. Pousser le trimestriel/annuel.
- Repères à valider : B2C/indépendants 1 000 à 10 000 FCFA/mois, PME 15 000 à 100 000 FCFA/mois.
- Essai 7 à 14 jours sans paiement. Gratuit strictement plafonné si l'usage coûte (IA, SMS).

## 5. Renouvellement (obligatoire dans le livrable)

Rappels J−7, J−3, J−1, J0 avec lien de paiement direct. Période de grâce 3 à 7 jours. Échéance proche de la fin de mois. Paiement anticipé possible. Paiement par un tiers. Activation uniquement sur webhook. Taux de renouvellement suivi à part du churn volontaire.

## 6. Livrable

1. Hypothèses (confirmé / estimé).
2. Grille : plans, prix mensuel/trimestriel/annuel, métrique, limites.
3. Tableau des marges calculé par code.
4. Prix plancher.
5. Seuil de rentabilité.
6. Mécanique de renouvellement.
7. Risques et points à vérifier.
8. Plan de test sur 60 à 90 jours.
9. Le bloc `PLANS` prêt à coller dans `convex/lib/plans.ts`.

## 7. Pièges

Copier un pricing en dollars. Oublier le fixe et le cash-out. Mensuel uniquement. Prix non ronds. Activer sur redirection. Ignorer les plafonds. Prendre les frais d'un blog pour définitifs.
