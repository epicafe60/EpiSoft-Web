---
title: Allergènes, origine, local et bio
module: catalogue
roles: [PRODUITS]
rules: [R-PRD-01, R-PRD-06]
related:
  [
    creer-ou-modifier-un-produit,
    etiquettes,
    regles-et-controles-du-catalogue,
    lot-et-date-limite,
    fournisseurs,
  ]
updated: 2026-12-12
---

## À quoi ça sert

Un produit alimentaire vendu doit porter des informations que la loi impose : allergènes, ingrédients, quantité nette, origine pour certaines familles (règlement UE 1169/2011). Les mentions « local » et « bio » doivent aussi être justifiées. La fiche produit les demande et l’étiquette les imprime.

## Activer l’option

L’association décide si elle demande les allergènes, les ingrédients, la quantité nette et l’origine : c’est Administration › Paramètres, « Demander et afficher les allergènes et les ingrédients ». Tant que l’option est désactivée, ces champs n’apparaissent pas sur la fiche, rien n’est refusé et rien n’est affiché ; ce qui a déjà été saisi est conservé. Le lot et la date limite à la réception restent toujours demandés pour un produit alimentaire.

Les contrôles sur « local » et « bio » ne dépendent pas de cette option.

## Pas à pas

Dans le bloc « Information du consommateur » de la fiche (il n’existe pas pour un service) :

1. Cochez **« Produit alimentaire »**.
2. **« Lot et date imprimés sur l’emballage par le fournisseur »** est coché par défaut. Décochez pour le pain, la boulangerie ou le vrac : à la réception, le lot est alors créé automatiquement (date de réception et fournisseur) et rien n’est à saisir ([détails](aide:lot-et-date-limite)).
3. **Allergènes** (option activée) : choisissez toujours l’un des deux :
   - « Aucun allergène déclaré » : c’est un choix, ce n’est pas la valeur par défaut ;
   - « Contient des allergènes (à cocher) » : cochez dans la liste des 14 allergènes réglementaires (gluten, crustacés, œufs, poissons, arachides, soja, lait, fruits à coque, céleri, moutarde, sésame, sulfites, lupin, mollusques).
     Le dépliant « Peut contenir des traces de » sert pour les allergènes qui ne sont que des traces.
4. **« Ingrédients »** : dans l’ordre de l’emballage. Un seul ingrédient : son nom (« Farine de blé »).
5. **Quantité nette** : un produit alimentaire vendu « À l’unité » a besoin d’une « Quantité unitaire » et d’une « Unité » (par exemple 500 et g), dans le bloc « Vente et prix ».
6. **Origine** : pour les fruits et légumes frais, le miel, la viande, les poissons et produits de la mer, les œufs et l’huile d’olive vierge, l’origine est obligatoire. Choisissez la famille dans « Origine obligatoire pour », puis indiquez « Origine (pays ou région) ». Laissez la famille vide pour les autres produits ; l’origine peut s’y indiquer aussi, sans obligation.
7. **« Local »** : cochez la qualité « Local » ; le champ « Pourquoi « local » ? » apparaît. Indiquez le producteur et la distance ou le lieu, par exemple « Ferme Durand, Montjavoult, 5 km ».
8. **« Bio »** : cochez la qualité « Bio ». Elle n’est acceptée que si le **fournisseur** du produit a un certificat bio valide sur sa fiche : numéro, organisme certificateur et date de fin de validité (voir [Fournisseurs](aide:fournisseurs)). Choisissez donc d’abord le fournisseur.

## Où ça se retrouve

- Dans [Produits](app:/catalogue), les badges « Infos à compléter » et « Bio non justifié », et la colonne « Allergènes et origine ».
- Sur l’[étiquette](aide:etiquettes) : phrase des allergènes (« Contient : lait, œufs. Peut contenir des traces de : fruits à coque. »), « Origine : … », « Local : … », « Bio : organisme numéro », une pastille rouge pour « local », verte pour « bio » (seulement si le certificat est valide) et le mot « Saisonnier ».
- Dans la boutique en ligne, quand l’option est activée.

## Règles et contrôles

| Règle                                                       | Pourquoi                                                  | Ce que vous verrez                                                                                                                                               |
| ----------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Allergènes : choix obligatoire pour un produit alimentaire. | Règlement UE 1169/2011 : jamais de réponse par défaut.    | « Allergènes : choisissez « Aucun allergène déclaré » ou « Contient des allergènes » (le choix est obligatoire pour un produit alimentaire). »                   |
| « Contient des allergènes » sans case cochée.               | Contradiction.                                            | « Cochez au moins un allergène, ou choisissez « Aucun allergène déclaré ». »                                                                                     |
| « Aucun allergène » avec des cases cochées.                 | Contradiction.                                            | « Des allergènes sont cochés : choisissez « Contient des allergènes », ou décochez-les. »                                                                        |
| Ingrédients obligatoires.                                   | Règlement UE 1169/2011.                                   | « Liste des ingrédients obligatoire pour un produit alimentaire (un seul ingrédient : son nom). »                                                                |
| Quantité nette d’un produit vendu à la pièce.               | Règlement UE 1169/2011.                                   | « Quantité nette obligatoire pour un produit alimentaire vendu à la pièce (par exemple 500 g). »                                                                 |
| Origine pour les familles concernées.                       | Règlements UE 1337/2013 et 1169/2011, directive « miel ». | « Origine obligatoire pour cette famille de produits (Miel) : indiquez le pays ou la région. »                                                                   |
| Famille d’origine réservée à l’alimentaire.                 | Cohérence.                                                | « Une famille d’origine obligatoire ne concerne que l’alimentaire. »                                                                                             |
| Un service n’est pas alimentaire.                           | Cohérence.                                                | « Un service n’est pas un produit alimentaire. »                                                                                                                 |
| « Local » se justifie (8 caractères au moins).              | La mention doit pouvoir être vérifiée (DGCCRF).           | « Un produit « local » doit être justifié : indiquez le producteur et la distance ou le lieu (par exemple « Ferme Durand, Montjavoult, 5 km »). »                |
| « Bio » exige un fournisseur.                               | Règlement UE 2018/848.                                    | « Un produit « bio » doit avoir un fournisseur dont le certificat bio est enregistré : choisissez d’abord son fournisseur. »                                     |
| « Bio » exige un certificat complet.                        | Idem.                                                     | « Qualité « bio » refusée : le fournisseur … n’a pas de certificat bio complet (numéro, organisme certificateur, date de fin de validité). Complétez sa fiche. » |
| « Bio » exige un certificat non expiré.                     | Idem.                                                     | « Qualité « bio » refusée : le certificat bio du fournisseur … a expiré le 31/12/2026. Enregistrez le nouveau certificat sur sa fiche. »                         |

Les mentions « local » et « bio » sont vérifiées à la création d’un produit puis dès que l’on change ses qualités, son fournisseur ou la justification « local » : un produit repris de l’ancien logiciel garde sa mention tant qu’on n’y touche pas.

## Si ça ne marche pas

- **La mention « bio » est refusée.** Ouvrez la fiche du fournisseur et complétez le certificat. Si le certificat a expiré, saisissez le nouveau.
- **« Infos à compléter » dans la liste.** Ouvrez la fiche : le message sous le champ dit ce qui manque.
