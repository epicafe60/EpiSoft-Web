---
title: Analyses de stock, d’achats et de caisse
module: stats
roles: [STATS]
rules: [R-STA-03]
related: [lire-les-statistiques, rapports-enregistres-et-exports]
order: 20
updated: 2026-12-12
---

## À quoi ça sert

Au-delà des ventes et de la marge, l’écran [Statistiques](app:/stats) propose des tableaux prêts pour décider : quoi commander, quoi ne plus acheter, où la caisse se trompe. Chaque tableau se règle avec **Du** et **Au** (voir [Lire les statistiques](aide:lire-les-statistiques)) et s’exporte en Excel.

## Pas à pas

1. Ouvrez [Statistiques](app:/stats) et cliquez sur l’onglet voulu.
2. Fixez la période. Pour « Achats », choisissez un **Fournisseur** et le **Pas** si besoin.
3. Lisez le tableau (le sous-titre rappelle la période).

## Ce que montre chaque onglet

| Onglet                 | Colonnes                                                                             | À savoir                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Modes de paiement      | Période, un montant par mode de paiement, Total                                      | Le pas (jour, semaine, mois) découpe la période.                                                    |
| Achats                 | Fournisseur, Période, Quantité, Montant HT                                           | Ce sont les réceptions, avec un total.                                                              |
| Mouvements de stock    | Type, Mouvements, Quantité nette, Valeur au coût                                     | Un type par ligne (vente, perte, correction, stock initial…).                                       |
| Ventes par foyer       | N° foyer, Membres, Tickets, Montant TTC                                              | Pour repérer les foyers très présents.                                                              |
| Produits dormants      | Code, Produit, Stock, Dernière vente, Valeur immobilisée HT                          | Produits en stock sans aucune vente sur la période (500 lignes au plus).                            |
| Heures de pointe       | Jour, Heure, Tickets, CA TTC                                                         | Pour caler les permanences.                                                                         |
| Pertes et casse        | Code, Produit, Quantité perdue, Valeur HT                                            | Uniquement les mouvements de type perte.                                                            |
| Autonomie de stock     | Code, Produit, Stock, Ventes / jour, Jours de stock                                  | Jours restants au rythme de vente de la période ; les plus urgents en premier (300 lignes au plus). |
| Suggestion de commande | Fournisseur, Code, Produit, Stock, En commande, À commander, Coût estimé             | Pour couvrir 30 jours au rythme de vente, net du stock et des commandes en cours.                   |
| Écarts de caisse       | Caissier, Clôtures, Avec écart, Écart net, Écart cumulé (valeur absolue), Pire écart | Pour repérer une erreur de rendu de monnaie qui se répète.                                          |

## Règles et contrôles

| Règle                                                                     | Pourquoi                                   | Ce que vous verrez                                                  |
| ------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| Les analyses de stock ne comptent que les produits actifs ou en commande. | Un produit inactif n’est plus à commander. | Ils n’apparaissent pas dans « Autonomie » ni « Dormants ».          |
| L’autonomie suppose que le rythme de la période se poursuit.              | C’est une estimation, pas une promesse.    | « Jours de stock restants au rythme de vente de la période ».       |
| La suggestion de commande est une aide, pas une commande.                 | Elle ne crée rien.                         | Utilisez-la pour préparer une commande dans les Approvisionnements. |

## Si ça ne marche pas

- Un tableau est vide : la période ne contient aucune donnée de ce type. Élargissez les dates.
- Pour passer la commande, voir l’aide du module Approvisionnements ; pour recompter, le module d’inventaire.
