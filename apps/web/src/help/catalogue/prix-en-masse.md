---
title: Mettre à jour les prix d’un fournisseur
module: catalogue
roles: [PRODUITS]
routes: [/catalogue/prix]
rules: [R-PRD-05, R-PRD-08]
related: [tva-et-prix-de-vente, etiquettes, regles-et-controles-du-catalogue]
updated: 2026-12-12
---

## À quoi ça sert

Un fournisseur envoie un nouveau tarif : plutôt que d’ouvrir cinquante fiches, [Prix en masse](app:/catalogue/prix) affiche tous ses produits dans une grille. Vous modifiez, vous relisez l’effet, vous validez en une fois.

## Pas à pas

1. Ouvrez [Prix en masse](app:/catalogue/prix) (bouton de la page Produits) et choisissez le fournisseur dans « Choisir un fournisseur… ». La grille montre les produits dont ce fournisseur est le fournisseur principal (actifs ou non), classés par nom.
2. Pour chaque ligne, modifiez ce qu’il faut :
   - « PA HT » : le nouveau prix d’achat hors taxes ;
   - « TVA » : le taux ;
   - « PV TTC » : le prix de vente ;
   - « Actif » : décochez pour désactiver le produit (il n’est plus vendable en caisse), recochez pour le réactiver.
     « PA TTC » et « Marque » (le taux de marque : (PV − PA TTC) ÷ PV) se calculent tout seuls et se mettent à jour pendant la saisie.
3. Les lignes modifiées sont surlignées. Le bouton « Valider N modification(s) » apparaît.
4. Il ouvre la fenêtre « Appliquer ces prix ? » qui résume l’effet :
   - « N produit(s) seront modifiés. » ;
   - « Variation moyenne du prix de vente : … % (la plus forte : … %). » ;
   - une ligne d’alerte si des prix de vente changent beaucoup (« … prix de vente changent de plus de moitié ou presque : vérifiez-les. »), si des produits seront vendus moins cher que leur prix d’achat, ou à 0 €, ou seront désactivés.
     Relisez, puis « Appliquer les prix ».
5. Un message « N produit(s) mis à jour. » confirme. Les nouveaux prix s’appliquent tout de suite en caisse, et les produits dont le prix de vente a changé entrent dans la file des [étiquettes à imprimer](aide:etiquettes).

## Ce qui se passe pour chaque produit

- L’historique des prix du produit reçoit une ligne (origine : mise à jour en masse).
- Si le PA HT ou le taux de TVA change, le montant de TVA et le PA TTC sont recalculés. Sinon, ceux de la fiche sont conservés.
- Une ligne dont rien n’a changé est ignorée.
- Le seuil d’alerte « plus de moitié » (50 % par défaut) est réglable par les responsables : c’est le seuil « Écart du prix saisi avec le catalogue » des « Seuils d’alerte » d’Administration › Paramètres.

## Règles et contrôles

| Règle                                            | Pourquoi                                             | Ce que vous verrez                                                                                                                                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une grille s’applique en bloc.                   | Éviter les demi-mises à jour.                        | La fenêtre « Appliquer ces prix ? » avec le résumé des effets.                                                                                                                                                                    |
| Pas de prix de vente à 0 € pour une marchandise. | Presque toujours une erreur.                         | « Nom du produit : Le prix de vente d’une marchandise ne peut pas être nul. »                                                                                                                                                     |
| Pas de revente à perte.                          | Article L442-5 du Code de commerce.                  | « Nom du produit : Le prix de vente est inférieur au prix d’achat HT : la revente à perte est interdite (art. L442-5 du Code de commerce). Si c’est une exception (produit périssable menacé, fin de série), indiquez le motif. » |
| TVA parmi les taux français.                     | Les listes ne proposent que 0, 2,1, 5,5, 10 et 20 %. | Le menu « TVA » de la ligne.                                                                                                                                                                                                      |

## Si ça ne marche pas

- **La validation est refusée à cause d’un prix sous le prix d’achat.** Cet écran n’a pas de champ « motif ». Corrigez le prix, ou ouvrez la fiche du produit : elle permet de saisir le motif d’une vente exceptionnellement sous le prix d’achat ([détails](aide:tva-et-prix-de-vente)).
- **Un produit n’est pas dans la grille.** Son fournisseur principal est un autre fournisseur : vérifiez-le sur sa fiche.
