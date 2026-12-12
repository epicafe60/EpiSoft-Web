---
title: Recharger la cagnotte d’un foyer
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-CAG-01, R-CAG-04, R-CAG-05, R-CAG-06]
related: [encaisser-une-vente, que-faire-si-adherents-et-cagnotte, regles-et-controles-de-la-caisse]
updated: 2026-12-12
---

## À quoi ça sert

La cagnotte est un compte prépayé **du foyer** : tous les membres du foyer l’utilisent, et chaque achat par cagnotte la débite tout de suite. On la recharge à la caisse quand un adhérent verse de l’argent.

## Pas à pas

1. Choisissez l’adhérent sur l’écran de vente.
2. Cliquez sur l’icône portefeuille « Versement sur la cagnotte » à côté de son nom.
3. Tapez le montant et choisissez le mode : Espèces, Chèque, Carte ou Virement.
4. Si l’adhérent a une adresse électronique, la case « Envoyer le reçu par courriel » est cochée : le reçu donne l’ancien solde, le montant et le nouveau solde. Décochez-la si la personne ne le veut pas.
5. « Enregistrer le versement ». Il est rattaché à la session de caisse : il compte dans le tiroir si c’est en espèces, dans les chèques ou la carte sinon.

Le versement apparaît dans « Opérations du jour » et se retrouve dans la fiche du foyer.

## Autres façons d’alimenter la cagnotte

- **La monnaie** d’un paiement en espèces peut être versée sur la cagnotte (case « Verser la monnaie… sur la cagnotte » dans la fenêtre Règlement).
- Une **correction** (erreur de saisie) se fait dans la fiche du foyer (gestion des adhérents), pas à la caisse.

## Règles et contrôles

| Règle                                                               | Pourquoi                                                              | Ce que vous verrez                                        |
| ------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------- |
| Le montant doit être positif.                                       | Un versement négatif n’existe pas.                                    | « Montant invalide. »                                     |
| Le découvert est limité (0 € par défaut).                           | On ne dépense pas plus que le solde, sauf décision des responsables.  | « Solde de cagnotte insuffisant (…). » au moment de payer |
| Un versement élevé (200 € par défaut) est signalé aux responsables. | Pour qu’ils le vérifient.                                             | Rien ne bloque : le versement est enregistré et signalé.  |
| Le solde affiché hors ligne est une estimation.                     | Il tient compte de ce que ce poste a fait depuis la dernière synchro. | « solde estimé »                                          |
