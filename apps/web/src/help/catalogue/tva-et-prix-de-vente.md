---
title: TVA, prix d’achat et prix de vente
module: catalogue
roles: [PRODUITS]
rules: [R-PRD-03, R-PRD-04, R-PRD-05]
related: [creer-ou-modifier-un-produit, prix-en-masse, regles-et-controles-du-catalogue]
updated: 2026-12-12
---

## À quoi ça sert

Le bloc « Vente et prix » de la fiche produit rassemble ce que l’épicerie paie (prix d’achat) et ce qu’elle demande (prix de vente). La règle de l’association : **la TVA est toujours calculée, jamais tapée.** Vous saisissez un seul prix d’achat, et l’application remplit les autres.

## Pas à pas

1. Choisissez le **mode de vente** :
   - « Vente » : « À l’unité », « Au poids » ou « Au volume » ;
   - « Quantité unitaire » et « Unité » (g, kg, ml, L) : la quantité contenue dans un article (par exemple 500 et g pour un paquet de 500 g) ou, pour un produit au poids, l’unité de vente.
2. Choisissez le **« Taux de TVA »** : 0 %, 2,1 %, 5,5 %, 10 % ou 20 %.
3. Saisissez le prix d’achat de l’une de ces deux façons :
   - **« PA HT (€) »**, le prix d’achat hors taxes de la facture du fournisseur : « Montant de TVA (€) » (grisé, « Calculé : PA HT × taux. ») et « PA TTC (€) » se remplissent seuls. Changer le taux recalcule aussi les deux ;
   - **« PA TTC (€) »**, le prix du ticket de caisse d’un magasin : le PA HT et la TVA se déduisent du TTC et du taux.
     Les montants s’écrivent avec 4 décimales au plus.
4. Saisissez le **« Prix de vente TTC (€) »**. Tant que la case est vide et que le PA TTC est connu, l’écran propose en gris un prix (« Proposé : … (PA TTC + 10 %). ») : « Utiliser ce prix » le reprend. Ce n’est qu’une suggestion, rien n’est enregistré tant que vous ne la reprenez pas. Le pourcentage proposé se règle dans Administration › Paramètres (« Marge proposée sur un nouveau produit »), 10 % au départ.
5. Lisez la ligne sous les prix :
   - « Prix au kg : … » ou « Prix au litre : … » : le prix de vente ramené au kilo ou au litre selon la quantité unitaire et l’unité. C’est la mention obligatoire de l’étiquette pour un produit vendu en poids ou en volume.
   - « Taux de marque : … % » : (prix de vente − PA TTC) ÷ prix de vente. C’est le pourcentage du prix de vente qui reste à l’épicerie. Exemple : un produit acheté 2,40 € TTC et vendu 3,00 € a un taux de marque de 20 %. La mention « (Q2, définition à valider) » rappelle que l’association n’a pas encore tranché la définition de la marge : ne vous étonnez pas de la voir.
6. « Enregistrer » (ou « Créer le produit »). Un changement de prix est ajouté à l’« Historique des prix » et remet le produit dans la file des étiquettes.

## Vendre sous le prix d’achat

La revente à perte est interdite (article L442-5 du Code de commerce). Pendant la saisie, si le prix de vente est plus bas que le PA TTC, l’écran affiche : « Le prix de vente est inférieur au prix d’achat TTC : chaque vente fera perdre de l’argent. Vérifiez les deux prix. »

À l’enregistrement, si c’est bien le cas, le serveur refuse et un champ « Motif de vente sous le prix d’achat » apparaît. Il faut une vraie exception (produit périssable menacé, fin de série) : écrivez le motif, puis enregistrez de nouveau. Le motif est conservé dans le journal. Cela ne vaut que pour les marchandises dont le PA HT est renseigné.

## Règles et contrôles

| Règle                                                           | Pourquoi                                                      | Ce que vous verrez                                                                                                                                                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| La TVA se calcule : montant = PA HT × taux.                     | Décision de l’association : pas de TVA saisie ni « ajustée ». | « Le montant de TVA ne correspond pas au taux de 5,5 % du produit : il se calcule (HT × taux = 0.1100 €). »                                                                                                      |
| Le PA TTC est le PA HT plus la TVA.                             | Cohérence des trois montants.                                 | « Le PA TTC doit être égal au PA HT plus le montant de TVA. »                                                                                                                                                    |
| Le PA TTC n’est pas inférieur au PA HT.                         | Évident, mais une faute de frappe arrive.                     | « Le PA TTC ne peut pas être inférieur au PA HT. »                                                                                                                                                               |
| Taux de TVA parmi 0, 2,1, 5,5, 10 et 20 %.                      | Taux français.                                                | « Le taux de TVA du produit (… %) n’existe pas : 0, 2,1, 5,5, 10 ou 20 %. »                                                                                                                                      |
| Au plus 4 décimales sur un prix d’achat.                        | Précision des prix des fournisseurs.                          | « Montant invalide (4 décimales au plus). »                                                                                                                                                                      |
| Prix de vente jamais négatif ; jamais nul pour une marchandise. | Une vente à 0 € est presque toujours une erreur.              | « Prix négatif. » ; « Le prix de vente d’une marchandise ne peut pas être nul. »                                                                                                                                 |
| Pas de revente à perte sans motif.                              | Article L442-5 du Code de commerce.                           | « Le prix de vente est inférieur au prix d’achat HT : la revente à perte est interdite (art. L442-5 du Code de commerce). Si c’est une exception (produit périssable menacé, fin de série), indiquez le motif. » |

Le serveur refuse toute TVA qui n’est pas exactement celle du calcul, sans tolérance. Les fiches se remplissent seules, donc ce refus n’arrive que si l’on modifie la TVA autrement que par l’écran.

## Si ça ne marche pas

- **Le prix de vente n’est pas proposé.** Il faut un PA TTC (donc un PA HT et un taux) et la case « Prix de vente TTC » doit être vide.
- **Le prix au kg ne s’affiche pas.** Choisissez une « Unité » et une « Quantité unitaire » non nulle. Un service n’en a pas.
- Pour changer les prix de tous les produits d’un fournisseur : [Prix en masse](aide:prix-en-masse).
