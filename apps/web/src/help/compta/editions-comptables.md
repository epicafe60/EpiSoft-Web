---
title: Les éditions comptables
module: compta
roles: [COMPTA]
routes: [/compta/editions]
rules: [R-CPT-16, R-CPT-17, R-CPT-20, R-CPT-19]
related:
  [
    exporter-le-fec,
    budget-de-l-exercice,
    cloturer-l-exercice,
    exporter-en-excel,
    regles-et-controles-de-la-comptabilite,
  ]
order: 50
updated: 2026-12-12
---

## À quoi ça sert

Les [éditions](app:/compta/editions) sont les états que l’on tire des écritures : le résultat de l’association, son bilan, le journal de toutes les écritures, la TVA… Elles s’affichent à l’écran et se téléchargent en **Excel** ou en **PDF**. Elles ne modifient rien.

## Pas à pas

1. Choisissez l’**Édition** dans la liste.
2. Choisissez l’**Exercice** (sauf pour les éditions qui couvrent tous les exercices : « Dettes fournisseurs par ancienneté », « Rapprochement cagnottes / 411000 » et « Allocations comptables »).
3. Selon l’édition, d’autres filtres apparaissent (voir le tableau).
4. Cochez « Écritures validées seulement » si vous ne voulez pas les brouillons dans les chiffres.
5. Lisez le résultat à l’écran, ou cliquez sur « Excel » ou « PDF » pour le télécharger (le fichier s’appelle `nom-de-l-édition-date.xlsx` ou `.pdf`). Les en-têtes du PDF reprennent l’identité de l’association.

## Les éditions

| Édition                                                     | Ce qu’elle montre                                                                                                                                                                                                                                                                                           | Filtres propres                                                                          |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Situation intermédiaire                                     | Ventes, achats, variation de stock, marge brute (et taux de marge), autres produits (comptes 74 à 77), charges (comptes 61 à 68), résultat. Pratique en cours d’année.                                                                                                                                      |                                                                                          |
| Compte de résultat                                          | Les charges et les produits par compte, avec leur total, et le résultat : « Résultat : excédent » ou « Résultat : déficit ». L’écriture de résultat de la clôture est laissée de côté pour qu’un exercice clôturé montre toujours son résultat.                                                             |                                                                                          |
| Budget et réalisé                                           | Pour chaque compte de charge ou de produit : budget, réalisé, écart et « Réalisé / budget ». Voir [Le budget de l’exercice](aide:budget-de-l-exercice).                                                                                                                                                     | Un exercice est obligatoire.                                                             |
| Bilan                                                       | Actif et passif simplifiés. Le résultat qui n’est pas encore affecté (charges et produits non soldés) est ajouté au passif, à la ligne « Résultat de l’exercice ».                                                                                                                                          |                                                                                          |
| Balance des comptes                                         | Pour chaque compte : total au débit, total au crédit, solde.                                                                                                                                                                                                                                                | « Du compte » / « Au compte » (par exemple 401000 à 401999 pour les seuls fournisseurs). |
| Journal                                                     | Toutes les lignes d’écritures, dans l’ordre des dates. Un brouillon est affiché « brouillon » à la place de son numéro.                                                                                                                                                                                     | « Journal » (« Tous » ou un code).                                                       |
| Grand livre                                                 | Pour chaque compte, ses lignes avec le solde progressif.                                                                                                                                                                                                                                                    | « Du compte » / « Au compte ».                                                           |
| Rapprochement cagnottes / 411000                            | Mois par mois, la variation des cagnottes des foyers comparée à celle du compte 411000, avec l’écart du mois et l’écart cumulé. C’est le contrôle que les cagnottes des foyers et la comptabilité racontent la même chose.                                                                                  |                                                                                          |
| Dettes fournisseurs par ancienneté                          | Les factures à payer par fournisseur, selon l’échéance : « Non échu », « 0 à 30 jours », « 31 à 60 jours », « 61 à 90 jours », « Plus de 90 jours ».                                                                                                                                                        |                                                                                          |
| TVA collectée et déductible (CA3)                           | Par taux : ventes HT, TVA collectée, achats HT, TVA déductible, solde, puis « TVA à payer » ou « Crédit de TVA ». Elle sert à remplir la déclaration de TVA (CA3). N’apparaît que si l’association est **assujettie** à la TVA ; ne compte que les opérations faites sous ce régime, hors dons et cagnotte. | « Du » / « Au » (facultatifs : un mois ou un trimestre).                                 |
| Allocations comptables (tickets, dons, adhésions, cagnotte) | Une ligne par ticket et par paiement fait hors ticket, avec le don, l’adhésion, le versement sur la cagnotte, l’achat, le total et un contrôle. Les tickets annulés n’y figurent pas (le sous-titre dit combien). Un versement sur la cagnotte n’est pas un achat : il reste hors du total.                 | « Du » / « Au » **obligatoires** (proposés : le mois en cours).                          |

Le Journal et le Grand livre s’arrêtent à 20 000 lignes ; l’extraction des allocations est refusée au-delà (voir plus bas).

## Règles et contrôles

| Règle                                                                                  | Pourquoi                                                 | Ce que vous verrez                                                                                                                                                          |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Les brouillons comptent dans les chiffres, sauf avec « Écritures validées seulement ». | Pour voir la situation à jour avant d’avoir tout validé. | La case est décochée par défaut.                                                                                                                                            |
| L’extraction des allocations exige ses deux dates.                                     | Sans elles, la période serait trop vaste.                | « Indiquez la période de l’extraction (du … au …). » ; « La date de début doit précéder la date de fin. » ; « Trop d’opérations (N) : choisissez une période plus courte. » |
| Le budget se lit par exercice.                                                         | Le budget est annuel.                                    | « Choisissez un exercice. »                                                                                                                                                 |
| La TVA n’est proposée qu’à une association assujettie.                                 | Sans assujettissement, il n’y a pas de TVA à déclarer.   | L’entrée « TVA collectée et déductible (CA3) » est absente de la liste.                                                                                                     |
| Une édition inconnue est refusée.                                                      |                                                          | « Édition inconnue. »                                                                                                                                                       |
| Un exercice choisi doit exister.                                                       |                                                          | « Exercice introuvable. »                                                                                                                                                   |

## Pour l’expert-comptable ou l’administration

Le **fichier des écritures comptables (FEC)** est en bas de l’écran : voir [Exporter le FEC](aide:exporter-le-fec).

## Si ça ne marche pas

- « Aucune donnée sur cette période. » : aucune écriture dans l’exercice et les filtres choisis. Décochez « Écritures validées seulement » si tout est encore en brouillon.
- Un chiffre vous étonne : ouvrez le **Journal** puis le **Grand livre** du compte concerné pour retrouver les écritures.
- Voir aussi [Exporter en Excel](aide:exporter-en-excel) pour les tableaux de l’application.
