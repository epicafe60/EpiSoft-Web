---
title: Lire les statistiques
module: stats
roles: [STATS]
routes: [/stats]
rules: [R-STA-01, R-STA-02, R-STA-03]
related: [analyses-stock-achats-et-caisse, rapports-enregistres-et-exports, exporter-en-excel]
order: 10
updated: 2026-12-12
---

## À quoi ça sert

L’écran [Statistiques](app:/stats) analyse les ventes, la marge, les achats et le stock **directement à partir des données de l’application** (tickets, mouvements), sans fichier à importer. Le coût des ventes utilise le prix d’achat HT en vigueur le jour de la vente (à défaut, le prix actuel).

Il faut le rôle **Statistiques**. Les chiffres de l’accueil (voir plus bas) dépendent d’autres rôles.

## Pas à pas

1. Ouvrez [Statistiques](app:/stats). Choisissez une analyse dans les onglets : **Ventes et marge**, **Tendance du CA**, **Modes de paiement**, **Achats**, **Mouvements de stock**, **Ventes par foyer**, **Produits dormants**, **Heures de pointe**, **Pertes et casse**, **Autonomie de stock**, **Suggestion de commande**, **Écarts de caisse**.
2. Réglez la période avec **Du** et **Au**. Par défaut : du premier jour du mois à aujourd’hui.
3. Selon l’analyse, d’autres filtres apparaissent : **Regrouper par** (Produit, Rayon, Univers, Fournisseur, Jour, Mois), **Univers**, **Rayon**, **Fournisseur**, **Pas** (Jour, Semaine, Mois).
4. Lisez le tableau. Dans « Ventes et marge », cliquez sur un titre de colonne pour trier. Les colonnes sont Quantité, CA TTC, CA HT, Coût HT, Marge, Taux, avec une ligne **Total** en bas.
5. Dans « Tendance du CA », le graphique et le tableau comparent chaque période avec la même période un an plus tôt (colonne « N-1 »), avec le nombre de tickets et le panier moyen.
6. Pour garder ou exporter, voir [Rapports enregistrés et exports](aide:rapports-enregistres-et-exports).

## Les chiffres de l’accueil

L’accueil affiche des blocs, chacun seulement pour les rôles qui s’en servent :

- **Chiffre d’affaires** pour « Aujourd’hui », « Semaine », « Mois » et « Année », avec le nombre de tickets, le panier moyen et la comparaison « N−1 » (même période l’an dernier, avec le pourcentage d’évolution). Rôles : Statistiques ou Caisse ;
- **Ventes du mois par mode de paiement** et **Meilleures ventes du mois** (Statistiques ou Caisse) ;
- **Produits sous le stock minimum**, avec le nombre d’étiquettes à imprimer (Statistiques, Produits ou Approvisionnements) ;
- **Factures à payer (7 jours)** (Statistiques, Approvisionnements ou Comptabilité) ;
- **Adhésions qui se terminent (30 jours)** (Statistiques ou Adhérents).

## Règles et contrôles

| Règle                                                                 | Pourquoi                                                      | Ce que vous verrez                                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Les chiffres viennent des tickets et des mouvements de l’application. | Une seule source de vérité.                                   | Aucun fichier à charger.                                                     |
| Le chiffre d’affaires est net des annulations.                        | Un ticket annulé ou remboursé se retranche.                   | Les annulations comptent en négatif.                                         |
| Le coût utilise le prix d’achat HT du jour de la vente.               | La marge d’hier ne bouge pas si le prix d’achat change après. | Le texte d’en-tête de l’écran le rappelle.                                   |
| La période doit aller d’une date au même jour ou plus tard.           | Une période à l’envers n’a pas de sens.                       | « La période est inversée. » (aucun tableau)                                 |
| Aucune vente sur la sélection.                                        | Un filtre trop strict.                                        | « Aucune vente sur cette sélection. » ou « Aucune vente sur cette période. » |
| L’écran est réservé au rôle Statistiques.                             | Données de gestion.                                           | Retour à l’accueil sans le rôle.                                             |

## Si ça ne marche pas

- Le menu Statistiques manque : demandez le rôle Statistiques à un administrateur ([Qui peut faire quoi](aide:qui-peut-faire-quoi)).
- Un chiffre vous surprend : ouvrez l’analyse voulue et resserrez les filtres, puis comparez avec les [analyses de stock, d’achats et de caisse](aide:analyses-stock-achats-et-caisse).
