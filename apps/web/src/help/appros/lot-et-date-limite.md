---
title: Numéro de lot et date limite à la réception
module: appros
roles: [APPROS]
routes: [/appros/commandes/$id]
related: [recevoir-une-commande, tracabilite-et-rappel-de-lot, stock-pertes-et-valorisation]
updated: 2026-12-12
---

## Pourquoi on les demande

Un produit alimentaire doit pouvoir être retrouvé s’il est rappelé (règlement CE 178/2002, article 18). L’application garde donc le **numéro de lot** du fournisseur et la **date limite** pour chaque réception, et sait ensuite dire quels clients ont acheté tel lot.

## Pas à pas

À la [réception](aide:recevoir-une-commande), sur chaque ligne d’un produit alimentaire :

1. **N° de lot** : recopiez celui imprimé sur l’emballage ou le carton.
2. **DLC ou DDM** : la date limite de consommation (« à consommer jusqu’au ») ou la date de durabilité minimale (« à consommer de préférence avant »).
3. Plusieurs lots sur la même livraison : une ligne par lot.

## Les cas particuliers

- **Fruits et légumes frais** : pas de date à saisir (ils n’en portent pas), le numéro de lot suffit.
- **Pain, viennoiserie, produits en vrac** dont l’emballage ne porte ni lot ni date : le responsable décoche « Lot et date imprimés… » sur la fiche produit. À la réception, l’application crée alors un **lot automatique** (date de réception + code du fournisseur, par exemple 20261212-1234) et ne demande rien.
- Un produit non alimentaire ou un service n’a pas de lot.

## Règles et contrôles

| Règle                                                                        | Message                                                                                                 |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Un numéro de lot est obligatoire.                                            | « Numéro de lot obligatoire (celui imprimé sur l’emballage). »                                          |
| Il ne dépasse pas 60 caractères.                                             | « Numéro de lot trop long (60 caractères au plus). »                                                    |
| « 0 », « - », « N/A », « néant », « inconnu », « ? », « xxx »… sont refusés. | « Numéro de lot invalide : recopiez celui imprimé sur l’emballage. »                                    |
| La date limite est obligatoire (sauf fruits et légumes).                     | « … : date limite (DLC) ou date de durabilité minimale (DDM) obligatoire pour un produit alimentaire. » |

## Ensuite

Les dates limites suivies s’affichent dans [Stock](app:/appros/stock), cadre « Dates limites » : un lot est signalé « J-n » quand il reste 7 jours ou moins, « périmé » ensuite. Un lot périmé se retire du stock comme une perte.
