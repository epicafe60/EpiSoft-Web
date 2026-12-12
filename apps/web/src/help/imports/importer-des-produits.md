---
title: Importer des produits
module: stats
roles: [PRODUITS]
rules: [R-IMP-01, R-IMP-04]
related: [assistant-d-import, regles-et-controles-des-imports, importer-des-membres]
order: 20
updated: 2026-12-12
---

## À quoi ça sert

Créer des produits en masse et mettre à jour le prix d’achat, le prix de vente ou le stock des produits existants, à partir d’un fichier. Les produits sont reconnus par leur **code** ou leur **code-barres**.

## Pas à pas

1. Dans [Imports](app:/imports), choisissez « Produits » et le fichier (voir [L’assistant d’import](aide:assistant-d-import)).
2. Sous « Champs à mettre à jour sur les produits existants », cochez ce qui doit changer : **Prix d’achat**, **Prix de vente**, **Stock (mouvement de correction)**. Rien de coché : les produits existants restent tels quels. Les nouveaux produits sont toujours créés.
3. Cliquez sur **Aperçu**. Les « Fournisseurs inconnus » apparaissent avec une liste : associez chacun à un fournisseur existant ou laissez « Aucun fournisseur ». L’association est mémorisée pour les prochains imports.
4. Cliquez sur **Appliquer l’import**.

Colonnes reconnues en « Fichier libre » : Code produit (obligatoire), Nom (obligatoire), Code-barres (EAN), Fournisseur, Réf. fournisseur, Prix d’achat, Type de prix (HT/TTC), TVA %, Prix de vente, Stock, Description, Alimentaire (oui/non), Ingrédients, Allergènes (ou « aucun »), Origine.

## Ce qui se passe à l’application

- Un produit créé reçoit son prix d’achat HT (calculé depuis le TTC si le fichier dit TTC), son prix d’achat TTC et sa TVA calculés, et il est marqué « étiquette à imprimer ». Un stock indiqué devient un mouvement « Stock initial ».
- Un produit existant dont le prix d’achat, le prix de vente ou le stock diffère, **et dont le champ est coché**, est mis à jour. Un changement de prix garde une trace dans l’historique des prix.
- Un stock importé crée un mouvement de **correction** de l’écart ; il n’écrase jamais l’historique.
- Un produit alimentaire importé sans décision sur les allergènes ou sans ingrédients n’est pas proposé en boutique en ligne tant qu’il n’est pas complété (si l’information alimentaire est demandée dans les paramètres). Un fichier qui ne dit rien est lu comme « alimentaire à compléter ».

## Règles et contrôles

| Règle                                                 | Pourquoi                                      | Ce que vous verrez                                                                    |
| ----------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------- |
| Le code est obligatoire et unique dans le fichier.    | Il identifie le produit.                      | « Code produit manquant. » / « Code en double dans le fichier. »                      |
| Le nom est obligatoire.                               | Un produit sans nom est inutilisable.         | « Nom manquant. »                                                                     |
| Les prix doivent être des nombres.                    | Éviter un prix faux.                          | « Prix de vente invalide. » / « Prix d’achat invalide. » / « Prix de vente négatif. » |
| La colonne « alimentaire » se remplit par oui ou non. | Éviter une étiquette fausse.                  | « Colonne « alimentaire » : répondez oui ou non. »                                    |
| Un allergène doit être connu.                         | Réglementation sur l’information alimentaire. | « Allergène inconnu : … »                                                             |
| Le stock modifie le stock par une correction.         | Garder l’historique.                          | Dans les mouvements de stock, une correction « Import … ».                            |
| La TVA n’est jamais saisie à la main.                 | Elle est calculée à partir du taux.           | Le prix d’achat TTC se calcule depuis le HT.                                          |

## Si ça ne marche pas

Voir [Règles et contrôles des imports](aide:regles-et-controles-des-imports). Une ligne en erreur ne bloque pas les autres : elle est comptée dans « erreur(s) » et ignorée.
