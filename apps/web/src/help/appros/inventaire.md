---
title: Faire un inventaire
module: appros
roles: [APPROS]
routes: [/appros/inventaires, /appros/inventaires/$id]
rules: [R-STK-04]
related: [stock-pertes-et-valorisation, que-faire-si-appros-et-stock]
updated: 2026-12-12
---

## À quoi ça sert

L’inventaire remet le stock de l’application en accord avec ce qu’il y a vraiment sur les étagères. **Seuls les produits comptés** sont modifiés : un inventaire partiel de 10 produits ne touche que ces 10 produits.

## Pas à pas

1. [Inventaires](app:/appros/inventaires) › « Nouvel inventaire ». Donnez un libellé (par défaut « Inventaire du jour ») et le **périmètre** : tout le catalogue, un fournisseur ou un rayon.
2. L’écran signale d’éventuels défauts à corriger avant de compter : produits au stock négatif, produits sans fournisseur.
3. Cochez « Suspendre les ventes en caisse pendant l’inventaire » si la boutique reste ouverte et que vous voulez un comptage net. La caisse affiche alors « Ventes suspendues : inventaire en cours. »
4. Le **stock théorique** est figé à l’ouverture. Imprimez au besoin la « Feuille de comptage » (Excel).
5. **Comptez** : scannez ou cherchez le produit, tapez la quantité. Le « Mode de saisie » permet d’**ajouter au comptage déjà saisi** (pratique si le même produit est à plusieurs endroits) ou de **remplacer** le comptage. Le filtre « À compter / Comptés / Tous » aide à retrouver les oublis.
6. **Valider** : le rapport d’écarts montre pour chaque produit le théorique, le compté, l’écart et sa valeur HT et TTC. Les ventes faites pendant le comptage ne sont pas comptées deux fois.
7. Si vous cochez « Mettre à 0 les … produit(s) non compté(s) », tous les produits non comptés du périmètre passent à zéro : « Attention : le stock de tous les produits non comptés du périmètre passera à zéro. » Sinon ils restent inchangés.

## Règles et contrôles

| Règle                                                       | Pourquoi                                         | Ce que vous verrez                                                                                                                                                                        |
| ----------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Écarts anormaux à vérifier avant validation.                | Éviter de valider une erreur de comptage.        | « N produit(s) sont très loin de leur stock théorique : … » et « Les écarts sont élevés au total : … » avec la case « J’ai recompté ces produits (ou je sais d’où viennent les écarts) ». |
| Une quantité comptée n’est jamais négative.                 | Impossible physiquement.                         | « Quantité négative. »                                                                                                                                                                    |
| Une caisse qui n’a pas tout envoyé peut fausser les ventes. | Les ventes en attente ne sont pas dans le stock. | « Des ventes peuvent encore être en attente sur : … Vérifiez que ces postes sont connectés, ou validez en connaissance de cause. »                                                        |
| Annuler un inventaire ne change aucun stock.                | Rien n’est appliqué avant la validation.         | « Annuler cet inventaire ? Aucun stock ne sera modifié. Les comptages saisis seront perdus. »                                                                                             |
