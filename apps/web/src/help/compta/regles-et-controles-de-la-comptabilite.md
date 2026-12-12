---
title: Règles et contrôles de la comptabilité
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-01, R-CPT-03, R-CPT-04, R-CPT-05, R-CPT-12, R-CPT-14, R-CPT-18, R-CPT-19]
related:
  [
    saisir-une-ecriture,
    valider-et-retrouver-les-ecritures,
    rapprocher-un-releve-bancaire,
    cloturer-l-exercice,
    exporter-le-fec,
    que-faire-si-comptabilite,
  ]
order: 80
updated: 2026-12-12
---

## À quoi ça sert

Cette page rassemble les contrôles que l’application fait **à votre place** dans la Comptabilité, avec la phrase exacte que vous verrez quand elle refuse quelque chose. Chaque ligne renvoie à l’article qui explique la situation en détail. Ces contrôles sont faits par le **serveur** : ils s’appliquent quel que soit l’écran utilisé.

## L’accès

Le module est réservé au rôle **Comptabilité** (l’administrateur y a aussi accès). La **réouverture** d’un exercice est réservée à l’administrateur.

## Les écritures

| Règle                                                                         | Ce que vous verrez                                                                                                                                               | Article                                                                       |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Au moins deux lignes, un compte par ligne, débit **ou** crédit.               | « Une écriture comporte au moins deux lignes. » ; « Ligne 1 : compte manquant. » ; « Ligne 1 : débit et crédit sur la même ligne. » ; « Ligne 1 : montant nul. » | [Saisir une écriture](aide:saisir-une-ecriture)                               |
| Débit = crédit au centime.                                                    | « Écriture déséquilibrée : débit … ≠ crédit …. »                                                                                                                 | [Saisir une écriture](aide:saisir-une-ecriture)                               |
| Libellé obligatoire.                                                          | « Libellé requis. »                                                                                                                                              | [Saisir une écriture](aide:saisir-une-ecriture)                               |
| Un compte désactivé n’est plus utilisable.                                    | « Le compte … est désactivé. »                                                                                                                                   | [Plan comptable](aide:plan-comptable-journaux-et-exercices)                   |
| La date tombe dans un exercice **ouvert**.                                    | « Aucun exercice ne couvre le … » ; « L’exercice … est clôturé. »                                                                                                | [Plan comptable](aide:plan-comptable-journaux-et-exercices)                   |
| Une écriture validée est figée.                                               | « Cette écriture est validée : contre-passez-la pour la corriger. » ; « Une écriture validée ne se supprime pas : contre-passez-la. »                            | [Corriger une écriture validée](aide:corriger-une-ecriture-validee)           |
| Une seule contre-passation par écriture, et seulement d’une écriture validée. | « Cette écriture a déjà été contre-passée. » ; « Seule une écriture validée se contre-passe : modifiez ou supprimez un brouillon. »                              | [Corriger une écriture validée](aide:corriger-une-ecriture-validee)           |
| La validation numérote sans trou, par journal et par exercice.                | « L’exercice de cette écriture est clôturé. » ; « Écriture « … » : … » (si elle est déséquilibrée)                                                               | [Valider et retrouver les écritures](aide:valider-et-retrouver-les-ecritures) |

## Le plan comptable, les journaux et les exercices

| Règle                                                                  | Ce que vous verrez                                                                                                                |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Compte : numéro à 6 chiffres, unique, libellé obligatoire.             | « Numéro à 6 chiffres. » ; « Le compte … existe déjà. » ; « Libellé requis. »                                                     |
| Un compte utilisé ne change pas de numéro et ne se supprime pas.       | « Le numéro d’un compte déjà utilisé ne peut plus changer. » ; « Ce compte est utilisé : désactivez-le plutôt que le supprimer. » |
| Journal : code de 5 caractères au plus, unique, figé une fois utilisé. | « 5 caractères au plus. » ; « Ce code de journal existe déjà. » ; « Le code d’un journal utilisé ne peut plus changer. »          |
| Exercices : pas de chevauchement, fin après début.                     | « Cet exercice en chevauche un autre. » ; « La fin précède le début. »                                                            |

Détail : [Plan comptable, journaux et exercices](aide:plan-comptable-journaux-et-exercices).

## La banque

| Règle                                                                        | Ce que vous verrez                                                                                                                       | Article                                                     |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Pas de ligne importée deux fois.                                             | « N opération(s) importée(s), M déjà connue(s). »                                                                                        | [Importer un relevé](aide:importer-un-releve-bancaire)      |
| Soldes nécessaires.                                                          | « Ce format ne porte pas les soldes : indiquez le solde d’ouverture et de clôture. »                                                     | [Importer un relevé](aide:importer-un-releve-bancaire)      |
| Une ligne se rapproche une fois, sur un relevé ouvert.                       | « La ligne « … » est déjà rapprochée. » ; « Ce relevé est clos. »                                                                        | [Rapprocher un relevé](aide:rapprocher-un-releve-bancaire)  |
| Un relevé ne se clôt que complet et juste.                                   | « N ligne(s) restent à rapprocher. » ; « Écart de … € entre le relevé et ses lignes. »                                                   | [Rapprocher un relevé](aide:rapprocher-un-releve-bancaire)  |
| Défaire un rapprochement ne doit rien laisser à moitié.                      | « L’écriture « … » créée par ce rapprochement est validée : contre-passez-la d’abord, puis détachez la ligne. »                          | [Rapprocher un relevé](aide:rapprocher-un-releve-bancaire)  |
| Une règle d’affectation a un motif, une contrepartie, une expression valide. | « Motif requis. » ; « Indiquez un compte de contrepartie, un fournisseur ou le rapprochement des foyers. » ; « Expression invalide : … » | [Règles d’affectation](aide:regles-d-affectation-bancaires) |

## La clôture de l’exercice

| Règle                                                                                                   | Ce que vous verrez                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tout est validé, la banque est rapprochée, la balance est équilibrée, l’exercice précédent est clôturé. | « N écriture(s) en brouillon : validez-les ou supprimez-les. » ; « N ligne(s) bancaire(s) à rapprocher, M relevé(s) non clos. » ; « La balance est déséquilibrée de … €. » ; « L’exercice … doit être clôturé d’abord. » |
| Approbation après la fin de l’exercice, avec la référence du procès-verbal.                             | « L’assemblée générale se tient après la fin de l’exercice. » ; « Référence du procès-verbal requise. »                                                                                                                  |
| Un exercice approuvé ne se rouvre jamais.                                                               | « Les comptes de l’exercice … ont été approuvés par l’assemblée générale : il ne peut plus être rouvert. Passez les corrections dans l’exercice en cours. »                                                              |

Détail : [Clôturer l’exercice](aide:cloturer-l-exercice).

## Le FEC

Le fichier est refusé tant qu’il contient une erreur : « Le FEC ne peut pas être produit : … ». Détail et liste des anomalies : [Exporter le FEC](aide:exporter-le-fec).

## Les clôtures Z

Les clôtures sont définitives et se font dans l’ordre : « Cette période est déjà clôturée : une clôture ne se refait pas. » ; « Une session de caisse est encore ouverte : clôturez la caisse d’abord. » Détail : [Les clôtures Z de la caisse](aide:clotures-z-de-la-caisse).

## Tout est tracé

Chaque création, modification, validation, contre-passation, rapprochement, clôture ou approbation est enregistrée au journal d’audit, avec son auteur et sa date.
