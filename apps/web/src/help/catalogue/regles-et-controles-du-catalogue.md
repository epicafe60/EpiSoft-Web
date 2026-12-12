---
title: Règles et contrôles du catalogue
module: catalogue
roles: [PRODUITS]
rules: [R-PRD-01, R-PRD-04, R-PRD-08]
related:
  [creer-ou-modifier-un-produit, tva-et-prix-de-vente, information-du-consommateur, prix-en-masse]
updated: 2026-12-12
---

## À quoi ça sert

Cette page résume ce que l’application **refuse** (obligation légale ou règle de l’association) et ce qu’elle **signale** sans bloquer, dans le catalogue. Les détails et les messages complets sont dans les articles liés.

## Ce qui est refusé

| Règle                                                                                                                                                                | Pourquoi                                                                | Ce que vous verrez                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TVA qui n’est pas exactement PA HT × taux.                                                                                                                           | Décision de l’association : la TVA se calcule toujours, sans tolérance. | « Le montant de TVA ne correspond pas au taux de 20 % du produit : il se calcule (HT × taux = 1.0000 €). »                                                                                                       |
| PA TTC différent du PA HT plus la TVA, ou inférieur au PA HT.                                                                                                        | Cohérence des prix d’achat.                                             | « Le PA TTC doit être égal au PA HT plus le montant de TVA. » ; « Le PA TTC ne peut pas être inférieur au PA HT. »                                                                                               |
| Prix de vente nul pour une marchandise.                                                                                                                              | Probable erreur de saisie.                                              | « Le prix de vente d’une marchandise ne peut pas être nul. »                                                                                                                                                     |
| Prix de vente sous le prix d’achat, sans motif.                                                                                                                      | Revente à perte interdite (art. L442-5 du Code de commerce).            | « Le prix de vente est inférieur au prix d’achat HT : la revente à perte est interdite (art. L442-5 du Code de commerce). Si c’est une exception (produit périssable menacé, fin de série), indiquez le motif. » |
| Produit alimentaire sans choix d’allergènes, sans ingrédients, sans quantité nette (vendu à la pièce) ou sans origine (famille concernée) — si l’option est activée. | Règlement UE 1169/2011.                                                 | « Liste des ingrédients obligatoire pour un produit alimentaire (un seul ingrédient : son nom). » et ses semblables, [liste complète](aide:information-du-consommateur)                                          |
| Produit « local » sans justification.                                                                                                                                | La mention doit être vérifiable (DGCCRF).                               | « Un produit « local » doit être justifié : indiquez le producteur et la distance ou le lieu (par exemple « Ferme Durand, Montjavoult, 5 km »). »                                                                |
| Produit « bio » sans certificat bio valide du fournisseur.                                                                                                           | Règlement UE 2018/848.                                                  | « Qualité « bio » refusée : le fournisseur … n’a pas de certificat bio complet (numéro, organisme certificateur, date de fin de validité). Complétez sa fiche. »                                                 |
| Code produit déjà utilisé, ou modifié après une vente.                                                                                                               | Le code identifie le produit en caisse et dans les tickets.             | « Le code 123456 est déjà utilisé. » ; « Le code d’un produit déjà vendu ne peut plus changer. »                                                                                                                 |
| Code-barres invalide, en double ou déjà attribué.                                                                                                                    | Éviter une erreur à la caisse.                                          | « Code-barres invalide (clé de contrôle EAN-13 ou EAN-8). » ; « Le code-barres … est déjà attribué à un autre produit. »                                                                                         |
| Service déclaré alimentaire.                                                                                                                                         | Cohérence.                                                              | « Un service n’est pas un produit alimentaire. »                                                                                                                                                                 |
| Enregistrer une fiche modifiée par quelqu’un d’autre entre-temps.                                                                                                    | Ne pas écraser son travail.                                             | « La fiche a été modifiée entre-temps. Rechargez-la avant d’enregistrer. »                                                                                                                                       |

## Ce qui est signalé sans bloquer

| Signal                                                                                 | Où                                                                                                                                   |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Produit au nom très proche d’un produit existant (doublon possible)                    | « Un produit au nom très proche existe déjà : … Vérifiez que ce n’est pas un doublon. » sous « Nom ».                                |
| Prix de vente sous le PA TTC                                                           | « Le prix de vente est inférieur au prix d’achat TTC : chaque vente fera perdre de l’argent. Vérifiez les deux prix. » sur la fiche. |
| Prix de vente changeant de plus de 50 % (seuil réglable) dans une mise à jour en masse | Fenêtre « Appliquer ces prix ? » de [Prix en masse](aide:prix-en-masse).                                                             |
| Fiche alimentaire incomplète                                                           | Badge « Infos à compléter » dans la liste ; ligne d’avertissement à l’impression des étiquettes.                                     |
| « Bio » sans certificat valide                                                         | Badge « Bio non justifié » ; étiquette imprimée sans la mention bio.                                                                 |
| Stock sous le minimum ou négatif                                                       | Stock en rouge dans la liste.                                                                                                        |

## Ce que fait la TVA des tickets

La TVA des ventes en caisse est calculée par taux sur le total du ticket, à partir des prix TTC et du taux de chaque produit : un mauvais taux sur une fiche fausse donc la TVA de tous les tickets qui contiennent ce produit. Vérifiez le « Taux de TVA » à la création.

## Si ça ne marche pas

[Que faire si… au catalogue](aide:que-faire-si-catalogue).
