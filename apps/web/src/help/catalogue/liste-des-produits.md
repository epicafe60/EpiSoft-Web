---
title: Rechercher et filtrer les produits
module: catalogue
roles: [PRODUITS, APPROS]
routes: [/catalogue]
rules: [R-PRD-07, R-PRD-10]
related: [creer-ou-modifier-un-produit, etiquettes, exporter-en-excel]
updated: 2026-12-12
---

## À quoi ça sert

La page [Produits](app:/catalogue) liste le catalogue : retrouver un produit, voir son prix et son stock d’un coup d’œil, repérer ceux dont la fiche est à compléter ou dont l’étiquette est à imprimer.

## Pas à pas

1. Dans « Rechercher un produit » (« Nom, code ou code-barres… »), tapez :
   - le **code** à six chiffres, ou le **code-barres** complet : le produit s’affiche ;
   - ou un ou plusieurs **mots du nom**, dans n’importe quel ordre, sans tenir compte des accents ni des majuscules.
2. Le menu « Statut » est sur « Actif » par défaut. Choisissez « Tous les statuts » (ou En commande, Inactif, Indisponible) pour voir aussi les autres : un produit désactivé ne s’affiche plus en caisse mais reste dans le catalogue et dans l’historique.
3. Le menu « Fournisseur » (« Tous les fournisseurs ») ne garde que les produits d’un fournisseur.
4. La case « Étiquettes à imprimer » ne garde que les produits de la file d’étiquettes. Le bouton « Marquer les N étiquettes comme faites » les retire de la file sans imprimer, par exemple si vous les avez faites à la main. Pour les imprimer, passez par [Étiquettes](aide:etiquettes).
5. Cliquez sur un en-tête (Code, Produit, Rayon, Prix, Stock) pour trier. Cliquez sur le nom d’un produit pour ouvrir sa fiche.

Vos filtres sont gardés pendant que vous restez connecté : en revenant d’une fiche, vous retrouvez la même liste. « Exporter en Excel » télécharge le tableau tel qu’affiché ([détails](aide:exporter-en-excel)).

## Ce que montre le tableau

| Colonne ou badge            | Ce que ça veut dire                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Prix                        | Prix de vente TTC. Pour un produit au poids ou au volume, l’unité suit le prix (par exemple « /kg »).                         |
| Stock                       | Le stock actuel. En rouge s’il est négatif ou sous le stock minimum de la fiche. « — » pour un service, qui n’a pas de stock. |
| Allergènes et origine       | Affichés seulement si l’option d’information du consommateur est activée ([détails](aide:information-du-consommateur)).       |
| Badge « Étiquette »         | Le produit est dans la file des étiquettes à imprimer.                                                                        |
| Badge « Infos à compléter » | La fiche d’un produit alimentaire n’a pas toutes les mentions légales.                                                        |
| Badge « Bio non justifié »  | Le produit porte la qualité « Bio » mais le certificat bio du fournisseur manque ou a expiré.                                 |
| Badge « Service » ou statut | Les produits qui ne sont pas « Actif » portent leur statut.                                                                   |

La liste montre au plus 1 000 produits : précisez la recherche ou un filtre si le produit cherché n’y est pas.

## Si ça ne marche pas

- **Aucun produit.** Le statut est peut-être sur « Actif » alors que le produit est inactif : choisissez « Tous les statuts ».
- **Pas de bouton « Nouveau produit », « Étiquettes », « Prix en masse », « Rayons » ou « Avis clients ».** Ils sont réservés au rôle « Produits ».
