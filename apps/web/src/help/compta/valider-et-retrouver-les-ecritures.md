---
title: Valider et retrouver les écritures
module: compta
roles: [COMPTA]
routes: [/compta/ecritures]
rules: [R-CPT-04, R-CPT-05]
related:
  [
    saisir-une-ecriture,
    corriger-une-ecriture-validee,
    propositions-d-ecritures,
    regles-et-controles-de-la-comptabilite,
  ]
order: 11
updated: 2026-12-12
---

## À quoi ça sert

La liste des [écritures](app:/compta/ecritures) montre tout ce qui est écrit dans les comptes : ce que vous avez saisi et ce que l’application a préparé. C’est ici que vous **validez les brouillons** après relecture. Valider **fixe** l’écriture et lui **donne son numéro** (par exemple `VTE-2026-0042` : journal, année de l’exercice, numéro d’ordre). Les numéros se suivent sans trou, par journal et par exercice, dans l’ordre des dates.

## Retrouver une écriture

Au-dessus du tableau :

- **Exercice** : « Tous les exercices » ou un exercice précis.
- **Journal** : « Tous les journaux » ou un journal (code · libellé).
- **État** : « Tous les états », « Brouillons » ou « Validées ».
- **Rechercher** : tapez un morceau du libellé ou de la pièce.

Le tableau donne la date, le numéro (un tiret tant que l’écriture est un brouillon), le libellé (cliquez pour l’ouvrir), la pièce, le montant et l’état. Un petit texte à côté du libellé indique l’origine d’une écriture générée : Caisse, Facture, Règlement, Banque, Remise, Clôture ou À-nouveaux. Les titres de colonnes trient la liste. La liste montre au plus **200** écritures, les plus récentes d’abord : affinez avec les filtres pour retrouver les plus anciennes.

## Valider des brouillons

1. Relisez les brouillons (cliquez sur leur libellé pour voir les lignes).
2. Cochez ceux à valider, ou cliquez sur « Sélectionner les brouillons » pour tout cocher (« Tout désélectionner » défait la sélection).
3. Cliquez sur « Valider la sélection (N) ».

L’application contrôle chaque écriture au moment de valider, dans l’ordre des dates. Si une seule est refusée, **aucune** de la sélection n’est validée : corrigez l’écriture signalée et recommencez.

## Règles et contrôles

| Règle                                      | Pourquoi                                                       | Ce que vous verrez                                                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Seul un brouillon équilibré se valide.     | Une écriture déséquilibrée fausserait tous les états.          | « Écriture « Caisse du 02/12/2026 » : Écriture déséquilibrée : débit 100.00 ≠ crédit 90.00. »                                             |
| L’exercice de l’écriture doit être ouvert. | Un exercice clôturé ne reçoit plus de numéro.                  | « L’exercice de cette écriture est clôturé. »                                                                                             |
| Une écriture validée ne change plus.       | Elle fait foi ; on la corrige par une écriture inverse.        | Le formulaire s’ouvre en lecture seule avec « Contre-passer » : voir [Corriger une écriture validée](aide:corriger-une-ecriture-validee). |
| La numérotation est continue.              | Un trou dans les numéros serait relevé par un contrôle fiscal. | Les numéros sont attribués à la validation, jamais à la saisie.                                                                           |

## Si ça ne marche pas

- « Valider la sélection » est grisé : aucune écriture n’est cochée.
- Le message d’erreur nomme une écriture : ouvrez-la, rendez-la équilibrée (« Solder »), enregistrez, puis revalidez.
- Une écriture générée par la caisse vous semble fausse : ne la validez pas, ouvrez-la et corrigez-la tant qu’elle est un brouillon. Une fois validée, passez par [la contre-passation](aide:corriger-une-ecriture-validee).
