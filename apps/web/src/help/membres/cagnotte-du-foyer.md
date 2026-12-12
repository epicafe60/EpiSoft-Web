---
title: Cagnotte : verser, corriger, annuler
module: membres
roles: [ADHERENTS]
routes: [/foyers/$id]
rules: [R-CAG-01, R-CAG-03, R-CAG-04, R-CAG-06, R-CAG-07, R-CAG-08]
related: [recharger-une-cagnotte, foyer-et-referent, que-faire-si-adherents-et-cagnotte]
updated: 2026-12-12
---

## À quoi ça sert

La cagnotte est le compte prépayé du **foyer**. Son solde est la somme de toutes ses opérations (versements, achats, remboursements, corrections) : on ne le modifie jamais directement, on ajoute une opération qui garde la trace de qui, quand et pourquoi.

Sur la page du foyer, « Solde de la cagnotte » donne le solde et « Opérations de cagnotte » l’historique (filtrable, exportable). « Historique envoyé. » confirme l’envoi de l’historique par courriel au foyer.

## Enregistrer un versement

1. Page du foyer, formulaire de versement : **montant**, **mode** (espèces, chèque, carte, virement), **date** (aujourd’hui ou passée), commentaire.
2. Un reçu part par courriel au foyer (ancien solde, montant, nouveau solde), sauf si vous le décochez.
3. Au-delà du seuil habituel, une confirmation s’affiche : « Gros versement : vérifiez le montant. Vous allez créditer la cagnotte de … €. Nouveau solde : … »

## Annuler un versement

Un versement saisi **au bureau** s’annule **le jour même seulement** (« Annuler ce versement ? Le versement saisi aujourd’hui sera annulé et la cagnotte diminuée d’autant. »). Après, il faut une correction.

## Corriger la cagnotte

Pour une erreur ancienne : saisissez une **correction** (positive ou négative) avec un **motif** (au moins 3 caractères). Elle est journalisée à votre nom. Une grosse correction demande une confirmation : « Grosse correction de cagnotte… modifie l’argent du foyer sans pièce comptable ».

## Règles et contrôles

| Règle                                                                             | Pourquoi                                                | Ce que vous verrez                                                                                                                             |
| --------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Un versement est positif et ne dépasse pas 1 000 €.                               | Une faute de frappe ne doit pas créer une grosse somme. | « Montant trop élevé pour un rechargement (1 000 € au plus). »                                                                                 |
| Une correction ne dépasse pas 500 €, n’est pas nulle et a un motif.               | Même raison, plus la traçabilité.                       | « Montant trop élevé pour une correction (500 € au plus). » / « Le montant ne peut pas être nul. » / « Indiquez le motif. »                    |
| Au-delà de 100 €, la correction est faite par un administrateur.                  | Second regard sur les gros montants.                    | « Une correction de plus de 100 € doit être faite par un administrateur. »                                                                     |
| On ne corrige pas la cagnotte de son propre foyer.                                | Éviter de se servir soi-même.                           | « Vous ne pouvez pas corriger la cagnotte de votre propre foyer. » / « Demandez à une autre personne de faire cette correction. »              |
| Le solde ne descend pas sous le découvert autorisé.                               | 0 € par défaut.                                         | « Cette correction ferait descendre la cagnotte sous le découvert autorisé. »                                                                  |
| Un versement fait à la caisse ne s’annule pas ici ; un versement ancien non plus. | Il est lié au tiroir et à la clôture de la caisse.      | « Un versement fait en caisse ne peut pas être annulé ici. » / « Un versement ne peut être annulé que le jour même. Utilisez une correction. » |
| Un versement n’est annulé qu’une fois.                                            | Éviter de rendre deux fois.                             | « Ce versement est déjà annulé. »                                                                                                              |
