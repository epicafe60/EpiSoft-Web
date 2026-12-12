---
title: Client sans adhésion, adhésion de passage et renouvellement
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-VTE-02]
related: [encaisser-une-vente, regles-et-controles-de-la-caisse]
updated: 2026-12-12
---

## À quoi ça sert

Une personne qui n’est pas adhérente, ou dont l’adhésion est terminée, peut être servie selon le choix de l’association. L’adhésion s’ajoute au ticket comme un produit : le client règle tout en une fois.

## Pas à pas

**Client sans adhésion**

1. Laissez le champ « Adhérent » vide.
2. Un bandeau « Client sans adhésion. » propose le bouton « Adhésion de passage (prix) ».
3. Cliquez-le : la ligne s’ajoute et sa fenêtre s’ouvre pour que vous puissiez changer le montant si besoin.
4. Scannez ensuite les produits et encaissez normalement.

**Adhésion à renouveler**

1. Choisissez l’adhérent. Si son adhésion est expirée, ou s’il n’en a pas, le bandeau « Adhésion à renouveler. » apparaît.
2. « Ajouter l’adhésion annuelle (prix) » ajoute la ligne au ticket.

Le prix et la durée des adhésions se règlent dans [les types d’adhésion](app:/admin/adhesions).

## Règles et contrôles

| Règle                                                | Pourquoi                                                           | Ce que vous verrez                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Un adhérent ou une adhésion avant les produits.      | Chaque vente se rattache à quelqu’un, sauf une adhésion ou un don. | « Choisissez d’abord l’adhérent, ou lancez une adhésion de passage. »   |
| La vente aux non-adhérents peut être désactivée.     | Choix de l’association.                                            | « La vente aux non-adhérents est désactivée : choisissez un adhérent. » |
| L’adhésion expirée peut bloquer l’encaissement.      | Choix de l’association.                                            | « Adhésion expirée : ajoutez l’adhésion au ticket. »                    |
| Un adhérent inactif ou archivé ne peut rien acheter. | Compte fermé.                                                      | « … est inactif et ne peut pas acheter. »                               |

Les réglages « vente aux non-adhérents », « adhérent obligatoire d’abord » et « adhésion expirée bloquante » appartiennent aux responsables ; si un message vous surprend, demandez-leur.
