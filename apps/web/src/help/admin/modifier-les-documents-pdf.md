---
title: Modifier les documents PDF de l’application
module: admin
roles: [ADMIN]
routes: [/admin/documents]
related: [modifier-les-courriels, parametres-de-l-application]
order: 20
updated: 2026-12-12
---

## Où changer le texte et les colonnes du bon de commande ?

Administration › Documents PDF. Choisissez un document : le bon de commande fournisseur, le rapport de clôture de caisse ou les rapports comptables et statistiques.

Chaque bloc de texte (en-tête, fournisseur, bas de page…) se modifie comme un courriel, avec des variables comme {{numero}} ou {{fournisseur_nom}}. L’aperçu en dessous montre le PDF avec des valeurs d’exemple, avant d’enregistrer.

## Comment choisir les colonnes du tableau ?

Pour le bon de commande, cochez les colonnes à imprimer (référence fournisseur, prix HT, TVA, prix TTC, quantité, totaux), changez leur en-tête et leur ordre avec les flèches. La désignation du produit ne peut pas être retirée.

Les colonnes des rapports (journal, bilan…) dépendent de chaque rapport et ne se choisissent pas encore.

## Comment changer le logo des PDF ?

En haut de la page Administration › Documents PDF : « Logo des documents PDF ». Par défaut, c’est la même image que l’en-tête des courriels ; vous pouvez aussi choisir une autre image de la bibliothèque (PNG ou JPEG) ou en ajouter une nouvelle.

Le logo s’imprime en haut à droite de chaque document ; chaque document peut le masquer (case « Imprimer le logo »). Les courriels gardent leur propre image d’en-tête, réglée dans Courriels › Mise en page commune.

## Que devient une ligne dont la variable est vide ?

Elle disparaît : si l’association n’a pas de SIREN dans les paramètres, la ligne « SIREN : » n’est pas imprimée. « Rétablir la version d’origine » remet le texte et les colonnes de l’application.
