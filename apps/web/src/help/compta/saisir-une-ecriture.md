---
title: Saisir une écriture
module: compta
roles: [COMPTA]
routes: [/compta/ecritures/nouvelle, /compta/ecritures/$id]
rules: [R-CPT-04, R-CPT-05, R-CPT-06, R-CPT-07]
related:
  [
    valider-et-retrouver-les-ecritures,
    corriger-une-ecriture-validee,
    plan-comptable-journaux-et-exercices,
    regles-et-controles-de-la-comptabilite,
  ]
order: 10
updated: 2026-12-12
---

## À quoi ça sert

Pour une opération que l’application ne prépare pas toute seule (une subvention, un achat au comptant, une régularisation…), vous saisissez une **écriture** : un en-tête (journal, date, libellé) et des **lignes** (un compte et un montant au débit ou au crédit). L’écriture reste un **brouillon** tant que vous ne l’avez pas validée.

## Pas à pas

1. Dans [Écritures](app:/compta/ecritures), cliquez sur « Nouvelle écriture ».
2. Facultatif : dans « Charger un guide », choisissez un modèle (voir plus bas). Les lignes se remplissent. Si vous aviez déjà saisi des lignes, l’application demande « Remplacer les lignes ? » (« Les lignes déjà saisies seront remplacées par celles du guide. »).
3. Remplissez l’en-tête :
   - **Journal** : proposé par défaut sur OD (opérations diverses). Seuls les journaux actifs sont proposés.
   - **Date** : celle de l’opération. Elle doit tomber dans un exercice **ouvert**.
   - **Pièce** : le numéro de la facture, du chèque, etc. (facultatif).
   - **Mode de règlement** : —, Espèces, Chèque, Carte, Virement, Prélèvement ou Autre.
   - **Libellé** : obligatoire. Il est recopié sur chaque ligne dont vous ne remplissez pas le « Libellé de ligne ».
4. Remplissez les lignes (il y en a deux au départ, « Ajouter une ligne » en ajoute) :
   - **Compte** : choisissez dans la liste « numéro · libellé » (seuls les comptes actifs sont proposés).
   - **Débit** ou **Crédit** : tapez un montant dans l’une des deux colonnes ; l’autre se vide toute seule.
   - **Solder** : met sur cette ligne le montant qui manque pour équilibrer l’écriture, du bon côté.
   - La corbeille retire une ligne (il en reste toujours deux au minimum).
5. Sous le tableau, le message vous guide : « Saisissez des montants. », « Écart : … au crédit (ou au débit) à compléter. » puis « L’écriture est équilibrée. »
6. Cliquez sur :
   - « Enregistrer le brouillon » : l’écriture est gardée, modifiable. Le message « Écriture enregistrée. » s’affiche.
   - « Enregistrer et valider » (actif seulement quand l’écriture est équilibrée) : elle est enregistrée puis validée, et reçoit son numéro. **Elle n’est alors plus modifiable.**

## Sur un brouillon existant

Cliquez sur son libellé dans la liste. Vous pouvez modifier tout ce qui est décrit ci-dessus, puis :

- **Supprimer** : l’application demande « Supprimer ce brouillon ? » (« L’écriture en brouillon sera supprimée définitivement. »).
- **Dupliquer** : crée un nouveau brouillon avec les mêmes lignes (même date, même libellé : changez-les).
- **Enregistrer comme guide** : voir ci-dessous.

Une écriture **validée** s’affiche en lecture seule, avec le bouton « Contre-passer » : voir [Corriger une écriture validée](aide:corriger-une-ecriture-validee).

Les écritures créées par l’application (caisse, facture, règlement, banque, remise, clôture) portent un badge « Générée : Caisse » (ou Facture, Règlement, Banque, Remise, Clôture, À-nouveaux).

## Les guides de saisie

Un guide est un modèle d’écriture : journal, mode et lignes avec leurs comptes (et des montants s’ils sont fixes). Pour en créer un : ouvrez une écriture qui vous convient, cliquez sur « Enregistrer comme guide », donnez un « Nom du guide », choisissez une « Catégorie » et cochez « Conserver les montants » si les montants doivent être repris. Pour en charger un : « Charger un guide » dans une nouvelle écriture. Les guides se suppriment dans l’onglet [Plan comptable](app:/compta/plan) (« Guides de saisie »).

## Règles et contrôles

| Règle                                                     | Pourquoi                                                | Ce que vous verrez                                                                                                                                                                                              |
| --------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une écriture a au moins deux lignes.                      | Une écriture met toujours en jeu deux comptes au moins. | « Une écriture comporte au moins deux lignes. »                                                                                                                                                                 |
| Chaque ligne a un compte.                                 | Sans compte, le montant ne va nulle part.               | « Ligne 2 : compte manquant. »                                                                                                                                                                                  |
| Une ligne est au débit **ou** au crédit, avec un montant. | Une ligne ne peut pas être des deux côtés, ni à zéro.   | « Ligne 1 : débit et crédit sur la même ligne. », « Ligne 1 : montant nul. », « Ligne 1 : montant négatif. »                                                                                                    |
| Total des débits = total des crédits, au centime.         | C’est le principe de la comptabilité en partie double.  | « Écriture déséquilibrée : débit 100.00 ≠ crédit 90.00. » ; le bouton « Enregistrer et valider » reste grisé.                                                                                                   |
| Le libellé est obligatoire.                               | Il identifie l’écriture dans toutes les éditions.       | « Libellé requis. »                                                                                                                                                                                             |
| Le compte doit être actif.                                | Un compte désactivé ne reçoit plus d’écritures.         | « Le compte 658000 est désactivé. »                                                                                                                                                                             |
| La date doit tomber dans un exercice existant.            | Toute écriture appartient à un exercice.                | « Aucun exercice ne couvre le 15/03/2031. Créez l’exercice dans Comptabilité › Exercices. » (les exercices se créent dans l’onglet Plan comptable) ; en modification : « Aucun exercice ne couvre cette date. » |
| L’exercice doit être ouvert.                              | Un exercice clôturé est verrouillé.                     | « L’exercice Exercice 2025 est clôturé. »                                                                                                                                                                       |
| Une écriture validée ne se modifie ni ne se supprime.     | Les comptes validés servent de preuve.                  | « Cette écriture est validée : contre-passez-la pour la corriger. » ; « Une écriture validée ne se supprime pas : contre-passez-la. »                                                                           |

## Si ça ne marche pas

- Le bouton « Enregistrer et valider » est grisé : l’écriture n’est pas équilibrée. Lisez le message sous le tableau, ou utilisez « Solder » sur la dernière ligne.
- Un compte ne figure pas dans la liste : il n’existe pas ou il est inactif. Voir [Plan comptable, journaux et exercices](aide:plan-comptable-journaux-et-exercices).
- Pas d’exercice pour la date : créez-le dans l’onglet [Plan comptable](app:/compta/plan), carte « Exercices ».
