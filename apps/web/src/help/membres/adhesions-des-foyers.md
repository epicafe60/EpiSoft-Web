---
title: Enregistrer ou renouveler une adhésion
module: membres
roles: [ADHERENTS]
routes: [/foyers/$id]
rules: [R-ADH-01, R-ADH-02, R-ADH-03, R-ADH-04, R-ADH-05]
related: [foyer-et-referent, adherent-de-passage, regles-et-controles-des-adherents]
updated: 2026-12-12
---

## À quoi ça sert

L’adhésion donne le droit d’acheter à l’épicerie. Elle est rattachée au **foyer**, avec un type (tarif, durée), une date de début et une date de fin (début + durée − 1 jour).

## Pas à pas

À la caisse, l’adhésion se vend comme un produit (voir [adhésion de passage](aide:adherent-de-passage)) et crée toute seule l’enregistrement. Au bureau :

1. Ouvrez le foyer (lien depuis la fiche de l’adhérent).
2. Dans « Adhésion », choisissez le **type**, le **mode de paiement** et la **date**.
3. Le **montant** est le tarif du type. Seul un administrateur peut en saisir un autre, avec un motif.
4. Validez : l’adhésion apparaît dans « Adhésions » avec son montant.

## Relances

Si l’association l’a activé, un courriel de rappel part aux foyers dont l’adhésion se termine bientôt (15 jours avant par défaut). Côté foyer, la page « Mon foyer » affiche « bientôt échue » à moins de 30 jours de la fin.

À la caisse, un foyer à l’adhésion échue reçoit une alerte et la proposition d’ajouter l’adhésion au ticket ; l’association peut décider que c’est bloquant.

## Règles et contrôles

| Règle                                                            | Pourquoi                                     | Ce que vous verrez                                                                                                    |
| ---------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Le montant est celui du type choisi.                             | Tarif voté par l’association.                | « Le montant d’une adhésion est le tarif du type choisi. »                                                            |
| Déroger au tarif est réservé aux administrateurs, avec un motif. | Éviter les gestes commerciaux non tracés.    | « Le tarif est de … € ; seul un administrateur peut déroger. » / « Motif requis pour un montant différent du tarif. » |
| Type d’adhésion existant.                                        | Les types sont réglés dans l’administration. | « Type d’adhésion inconnu. »                                                                                          |

Les types d’adhésion (libellé, prix, durée) se règlent dans [les types d’adhésion](app:/admin/adhesions) par un administrateur.
