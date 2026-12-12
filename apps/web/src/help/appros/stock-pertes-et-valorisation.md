---
title: Stock, pertes, dates limites et valorisation
module: appros
roles: [APPROS]
routes: [/appros/stock]
rules: [R-STK-01, R-STK-03, R-STK-05, R-STK-06]
related: [inventaire, lot-et-date-limite, commander, que-faire-si-appros-et-stock]
updated: 2026-12-12
---

## À quoi ça sert

Le stock d’un produit est la **somme de tous ses mouvements** : ventes (−), annulations de vente (+), réceptions (+), pertes (−), corrections et inventaires (±). Rien n’est jamais « écrasé » : on peut toujours retrouver l’origine d’un chiffre.

[La page Stock](app:/appros/stock) rassemble quatre outils.

## À commander

Le cadre « À commander (stock sous le minimum) » liste les produits dont le stock est sous le minimum, par fournisseur. Un bouton prépare la [commande](aide:commander) du fournisseur. « Rien à commander. » s’affiche quand tout va bien.

## Perte, casse, péremption

1. Cadre « Perte, casse, péremption » : choisissez le produit, la **quantité** et le **motif** (obligatoire).
2. Enregistrez : « Perte enregistrée. » Le stock baisse et un mouvement « perte » est créé.

Si le stock deviendrait négatif, l’écran prévient : « Le stock deviendrait négatif… Un stock négatif veut dire qu’une réception ou un inventaire manque. Vérifiez d’abord que la dernière livraison est bien enregistrée. » Le serveur, lui, refuse : « La perte dépasse le stock du produit. » Une correction ne peut pas non plus passer le stock sous zéro.

## Dates limites

Le cadre « Dates limites » liste les lots suivis avec leur date : « J-n » quand il reste 7 jours ou moins, « périmé » ensuite. « Jeter » retire un lot périmé et enregistre la perte ; « Retirer » le retire de la liste sans perte (par exemple s’il a été saisi par erreur).

## Valorisation du stock

« Valorisation du stock » donne la valeur du stock **à une date** (champ « Au »), au dernier PA HT ou au dernier PA TTC (champ « Prix »). Elle sert au bilan et au résultat de l’association, et s’exporte en Excel.

## Règles et contrôles

| Règle                                                            | Message                                                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Un motif est obligatoire pour une perte et une correction.       | « Indiquez le motif. »                                                                                                   |
| Une quantité nulle n’a pas de sens.                              | « La quantité ne peut pas être nulle. »                                                                                  |
| Le stock ne passe pas sous zéro par une perte ou une correction. | « Le stock n’est que de … : une perte ne peut pas le rendre négatif. » ; « Cette correction rendrait le stock négatif. » |
