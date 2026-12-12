---
title: Organiser les univers et les rayons
module: catalogue
roles: [PRODUITS]
routes: [/catalogue/rayons]
rules: [R-PRD-01, R-PRD-09]
related: [creer-ou-modifier-un-produit, liste-des-produits]
updated: 2026-12-12
---

## À quoi ça sert

Le catalogue est rangé en **univers** (les grandes familles) qui contiennent des **rayons** (les étagères). Le **code d’un produit** se construit avec eux : un chiffre pour l’univers, deux chiffres pour le rayon, trois chiffres de séquence. [Univers et rayons](app:/catalogue/rayons) permet de les tenir à jour.

## Pas à pas

L’écran montre une carte par univers, titrée « code · nom », avec ses rayons.

### Ajouter un rayon

1. Dans la carte de l’univers, en bas, tapez le « Code » du rayon (**deux chiffres**) et son nom (« Nouveau rayon »).
2. Cliquez sur « Ajouter ». Le bouton reste grisé tant que le code ou le nom manque.
3. Si le code existe déjà dans cet univers : « Ce code de rayon existe déjà dans cet univers. »

### Renommer un rayon

Modifiez le nom dans sa ligne, puis cliquez ailleurs : il est enregistré. Le code d’un rayon ne se change pas ici, et les produits existants gardent leur code.

### Masquer un rayon de la boutique en ligne

Décochez « Boutique » sur la ligne du rayon : ses produits ne sont plus proposés dans la boutique, sans toucher à leur vente en caisse. Pour ne masquer qu’un seul produit, utilisez « Visible dans la boutique en ligne » sur sa fiche.

### Ajouter un univers

Dans la carte « Nouvel univers », tapez le « Code » (**un seul chiffre**) et le « Nom », puis « Ajouter ». Si le code est déjà pris : « Ce code d’univers existe déjà. »

Cet écran ne permet pas de supprimer un univers ni un rayon, ni de changer un code.

## Règles et contrôles

| Règle                                                        | Pourquoi                                   | Ce que vous verrez                                                              |
| ------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------- |
| Code d’univers : un chiffre ; code de rayon : deux chiffres. | Le code produit en tient compte.           | « Un chiffre. » ; « Deux chiffres. »                                            |
| Un code d’univers est unique.                                | Pas de doublon.                            | « Ce code d’univers existe déjà. »                                              |
| Un code de rayon est unique dans son univers.                | Pas de doublon.                            | « Ce code de rayon existe déjà dans cet univers. »                              |
| Un rayon contient au plus 999 produits.                      | Trois chiffres de séquence.                | « Le rayon 123 est plein (999 produits). »                                      |
| Le code d’un rayon doit se composer de chiffres.             | Pour proposer le code du prochain produit. | « Le rayon n’a pas un code compatible (univers 1 chiffre + rayon 2 chiffres). » |

## Si ça ne marche pas

Un rayon plein : créez un second rayon de même nature et utilisez-le pour les nouveaux produits.
