---
title: Mon premier jour de trésorier
module: compta
roles: [COMPTA]
routes: [/compta]
rules: [R-CPT-02, R-CPT-03, R-CPT-05, R-CPT-08, R-CPT-14, R-CPT-18]
related:
  [
    saisir-une-ecriture,
    propositions-d-ecritures,
    importer-un-releve-bancaire,
    editions-comptables,
    cloturer-l-exercice,
    regles-et-controles-de-la-comptabilite,
  ]
start: true
order: 1
updated: 2026-12-12
---

## À quoi ça sert

Le module **Comptabilité** tient les comptes de l’association : ce qui a été vendu à la caisse, ce qui a été acheté aux fournisseurs, ce qui est passé par la banque. Vous n’avez pas besoin d’être comptable : l’application fait une grande partie du travail (elle prépare les écritures) et vérifie que tout est équilibré. Votre rôle est de **relire, valider, rapprocher la banque, puis clôturer l’exercice**.

Ce module est réservé au rôle **Comptabilité**. L’administrateur le voit aussi.

## Les mots à connaître

- **Écriture** : une opération comptable, par exemple « les ventes de la semaine ». Elle a une date, un libellé et au moins deux lignes.
- **Ligne** : un compte et un montant, au **débit** ou au **crédit** (jamais les deux). Le total des débits doit toujours être égal au total des crédits : l’application refuse sinon.
- **Compte** : une case du plan comptable, identifiée par un numéro à 6 chiffres (par exemple 707000 pour les ventes de marchandises). Les comptes sont dans l’onglet « Plan comptable ».
- **Journal** : le cahier dans lequel on range l’écriture (ventes, banque, achats, opérations diverses…). Les journaux d’origine sont ACH, BNQ, CAI, VTE, OD et RAN ; ils se gèrent dans « Plan comptable ».
- **Brouillon et validée** : une écriture en **brouillon** peut encore être modifiée ou supprimée. Une fois **validée**, elle reçoit son numéro (par exemple `VTE-2026-0042`) et plus personne ne peut la changer : on la corrige par une **contre-passation**.
- **Exercice** : la période comptable (en général l’année). Il est **ouvert** tant qu’on y écrit, puis **clôturé**.
- **Rapprochement bancaire** : faire correspondre chaque ligne du relevé de la banque à une écriture.

## Les onglets

Les onglets de la Comptabilité, dans l’ordre :

| Onglet         | À quoi il sert                                                  | Article                                                                                                                        |
| -------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Écritures      | Voir, saisir, valider les écritures                             | [Saisir une écriture](aide:saisir-une-ecriture), [Valider et retrouver les écritures](aide:valider-et-retrouver-les-ecritures) |
| Propositions   | Préparer les écritures de ventes à partir des caisses clôturées | [Propositions d’écritures](aide:propositions-d-ecritures)                                                                      |
| Banque         | Importer les relevés et les rapprocher                          | [Importer un relevé bancaire](aide:importer-un-releve-bancaire)                                                                |
| Éditions       | Journal, grand livre, balance, résultat, bilan, TVA, FEC…       | [Les éditions comptables](aide:editions-comptables)                                                                            |
| Budget         | Prévoir les charges et les produits de l’année                  | [Le budget de l’exercice](aide:budget-de-l-exercice)                                                                           |
| Plan comptable | Comptes, journaux, exercices, guides de saisie                  | [Plan comptable, journaux et exercices](aide:plan-comptable-journaux-et-exercices)                                             |
| Clôture        | Clôturer l’exercice, faire approuver les comptes                | [Clôturer l’exercice](aide:cloturer-l-exercice)                                                                                |
| Clôtures Z     | Figer les totaux de la caisse (jour, mois, année)               | [Les clôtures Z de la caisse](aide:clotures-z-de-la-caisse)                                                                    |

## Pas à pas : une semaine ordinaire

1. Ouvrez [Écritures](app:/compta/ecritures) : c’est l’écran d’accueil de la Comptabilité. Repérez les **brouillons** (état « Brouillon »).
2. Ouvrez [Propositions](app:/compta/propositions) : les ventes des caisses clôturées qu’aucune écriture ne couvre encore y sont proposées. Cochez les périodes et cliquez sur « Générer les brouillons ».
3. Relisez ces brouillons dans Écritures, puis validez-les (« Valider la sélection »).
4. Quand vous recevez un relevé de la banque, allez dans [Banque](app:/compta/banque), importez-le, puis rapprochez chaque ligne et clôturez le relevé.
5. Quand vous voulez un chiffre (résultat, TVA, dettes fournisseurs), allez dans [Éditions](app:/compta/editions).
6. En fin d’année, suivez [Clôturer l’exercice](aide:cloturer-l-exercice).

Les factures des fournisseurs et leurs règlements créent leurs écritures toutes seules (voir [Factures fournisseurs](aide:factures-fournisseurs)) ; elles apparaissent dans la liste avec la mention « Facture » ou « Règlement ».

## Ce que fait l’application sans vous

À la clôture d’une caisse, l’application prépare un brouillon d’écriture de ventes (journal VTE). Les remises en banque, les règlements de factures et les virements de cagnotte reconnus lors du rapprochement créent aussi leurs écritures. Ces écritures sont des **brouillons** (sauf les contre-passations, les écritures de clôture et les à-nouveaux, validées aussitôt) : c’est vous qui les relisez et les validez.

## Si ça ne marche pas

Voir [Que faire si… (comptabilité)](aide:que-faire-si-comptabilite) et, pour toutes les règles, [Règles et contrôles de la comptabilité](aide:regles-et-controles-de-la-comptabilite).
