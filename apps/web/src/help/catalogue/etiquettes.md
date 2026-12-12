---
title: Imprimer les étiquettes
module: catalogue
roles: [PRODUITS]
routes: [/catalogue/etiquettes]
rules: [R-PRD-06]
related:
  [creer-ou-modifier-un-produit, information-du-consommateur, prix-en-masse, liste-des-produits]
updated: 2026-12-12
---

## À quoi ça sert

Un produit nouveau, ou dont le prix de vente a changé, doit recevoir une étiquette de rayon. L’application tient la **file des étiquettes à imprimer** et fabrique des planches A4 à découper. La file ne se vide que quand vous l’avez décidé : après l’impression, ou avec « Marquer … comme faites » dans la liste.

## Ce qui met un produit dans la file

- la création d’une marchandise ;
- un changement du prix de vente, sur la fiche ou dans [Prix en masse](aide:prix-en-masse).

## Pas à pas

1. Ouvrez [Étiquettes](app:/catalogue/etiquettes) (bouton « Étiquettes » de la page Produits). Tous les produits de la file sont cochés.
2. Décochez ceux dont vous ne voulez pas l’étiquette cette fois-ci. Cliquer sur un nom ouvre sa fiche.
3. Choisissez le « Format » : « A4, 24 étiquettes (3 × 8) » ou « A4, 40 étiquettes (4 × 10) ».
4. Laissez cochée « Retirer de la file après impression » pour que ces produits quittent la file. Décochez-la pour imprimer sans vider la file (un essai, par exemple).
5. Cliquez sur « Imprimer N étiquette(s) ». Le PDF s’ouvre dans un nouvel onglet : imprimez-le depuis le navigateur.
6. S’il reste des produits à compléter, l’écran écrit « Étiquettes imprimées, mais N produit(s) ont une information à compléter : » suivi de la liste. Les étiquettes sont imprimées quand même, sans ce qui n’est pas justifié (pas de ligne d’allergènes, pas de pastille « bio »). Complétez les fiches et réimprimez.

S’il n’y a rien à imprimer : « Aucune étiquette en attente. »

## Ce que porte une étiquette

- le nom du produit et son prix de vente TTC ; pour un produit au poids ou au volume, « le kg » ou « le litre » suit le prix ;
- pour un produit vendu à l’unité avec un poids ou un volume : « Prix au kg : … » ou « Prix au litre : … » ;
- si l’option d’information du consommateur est activée : les allergènes et l’origine ([détails](aide:information-du-consommateur)) ;
- « Local : … » (la justification), « Bio : organisme numéro », le mot « Saisonnier » ;
- « Fournisseur : … » ;
- une pastille rouge pour un produit local, verte pour un produit bio dont le certificat est valide.

Il n’y a pas de code-barres : les étiquettes sont destinées aux étagères. Si le texte est long, la police rapetisse pour que tout tienne dans l’étiquette.

## Règles et contrôles

| Règle                                               | Pourquoi                                        | Ce que vous verrez                                                                          |
| --------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Une étiquette dit ce que la loi demande du produit. | Allergènes, origine, prix au kilo, fournisseur. | Les lignes de la liste « information à compléter », au format « Nom du produit : message ». |
| « Bio » seulement avec un certificat valide.        | Règlement UE 2018/848.                          | « … (étiquette imprimée sans la mention bio) » après le message du certificat.              |
| La file ne se vide pas toute seule.                 | Ne perdre aucune étiquette.                     | Les produits restent listés tant que vous ne les avez pas retirés.                          |

## Si ça ne marche pas

- **Le PDF ne s’ouvre pas.** Votre navigateur a peut-être bloqué la nouvelle fenêtre : autorisez-la pour ce site, puis recommencez.
- **« Génération impossible. ».** L’impression a échoué sans autre explication : réessayez, et si cela persiste, [signalez le problème](aide:signaler-un-probleme).
- **J’ai imprimé sans cocher « Retirer de la file ».** Dans [Produits](app:/catalogue), cochez « Étiquettes à imprimer » puis « Marquer les N étiquettes comme faites ».
