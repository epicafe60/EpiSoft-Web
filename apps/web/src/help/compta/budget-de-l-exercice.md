---
title: Le budget de l’exercice
module: compta
roles: [COMPTA]
routes: [/compta/budget]
rules: []
related: [editions-comptables, saisir-une-ecriture, regles-et-controles-de-la-comptabilite]
order: 55
updated: 2026-12-12
---

## À quoi ça sert

Le budget est ce que l’association **prévoit** de dépenser (charges) et d’encaisser (produits) sur l’année, compte par compte. L’écran [Budget](app:/compta/budget) le met en regard de ce que les écritures montrent déjà (le **réalisé**) pour voir où l’on en est. Le budget est un montant **annuel** par compte ; il ne crée aucune écriture.

## Pas à pas

1. Choisissez l’**Exercice** (l’exercice le plus récent de la liste est proposé).
2. Le tableau a deux parties, **Charges** (comptes de classe 6) et **Produits** (comptes de classe 7). Pour chaque compte :
   - **Budget** : le montant prévu sur l’année, à saisir (vide = pas de budget) ;
   - **Prévu à ce jour (N %)** : la part du budget que l’on devrait avoir atteinte aujourd’hui, en proportion du temps écoulé de l’exercice (N % de l’année) ;
   - **Réalisé** : le montant dans les écritures de l’exercice (brouillons compris, l’écriture de résultat de la clôture exclue) ;
   - **Écart** : réalisé moins budget. Positif, c’est un dépassement pour une charge, un surplus pour un produit ;
   - **%** : réalisé divisé par budget (vide s’il n’y a pas de budget).
3. « Ajouter un compte » (liste « Choisir… ») ajoute un compte de charge ou de produit qui n’est pas encore dans le tableau.
4. En bas : la ligne **Résultat** (réalisé, avec « prévu » le résultat budgété : produits moins charges).
5. Cliquez sur « Enregistrer le budget » : « Budget enregistré. » Le lien « Excel » télécharge l’édition « Budget et réalisé ».

L’enregistrement **remplace tout le budget de l’exercice** par ce qui est à l’écran : un compte laissé vide ou à 0 est retiré du budget.

## Règles et contrôles

| Règle                                                                              | Pourquoi                                         | Ce que vous verrez                               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------ |
| Le budget ne porte que sur des comptes de charges ou de produits (classes 6 et 7). | Le budget compare des dépenses et des recettes.  | « Compte de charge ou de produit attendu. »      |
| Un montant n’est pas négatif.                                                      | Un budget est un plafond ou un objectif positif. | « Le montant ne peut pas être négatif. »         |
| Un montant est un nombre valide.                                                   |                                                  | « Montant invalide. »                            |
| Un compte n’apparaît qu’une fois.                                                  | Un seul montant par compte.                      | « Un compte apparaît deux fois dans le budget. » |
| Les comptes doivent exister.                                                       |                                                  | « Compte(s) inconnu(s) : … »                     |
| L’exercice doit exister.                                                           |                                                  | « Exercice introuvable. »                        |

## Si ça ne marche pas

- Le « Réalisé » vous semble trop haut : il compte aussi les écritures en **brouillon**. Validez ou supprimez-les ([Valider et retrouver les écritures](aide:valider-et-retrouver-les-ecritures)).
- Vous ne trouvez pas un compte dans « Ajouter un compte » : il n’existe pas dans le [plan comptable](app:/compta/plan) ou il est déjà dans le tableau.
