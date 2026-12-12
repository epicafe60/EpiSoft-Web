---
title: Créer ou modifier un produit
module: catalogue
roles: [PRODUITS]
routes: [/catalogue/nouveau, /catalogue/$id]
rules: [R-PRD-01, R-PRD-02, R-PRD-05, R-PRD-07, R-STK-05]
related: [tva-et-prix-de-vente, information-du-consommateur, etiquettes, rayons-et-univers]
updated: 2026-12-12
---

## À quoi ça sert

La fiche produit contient tout ce que l’épicerie sait d’un article. Une bonne fiche évite les erreurs en caisse, à la réception et sur l’étiquette.

## Créer un produit

1. Dans [Produits](app:/catalogue), cliquez sur « Nouveau produit ».
2. **Description.**
   - « Nom » : obligatoire. Si un produit au nom très proche existe, l’écran écrit « Un produit au nom très proche existe déjà : … Vérifiez que ce n’est pas un doublon. » Cliquez sur le nom proposé pour l’ouvrir. Ce n’est pas un blocage.
   - « Description » : facultative.
   - « Type » : « Marchandise », ou « Service » pour une adhésion, un don… Un service n’a pas de stock et se vend toujours à l’unité, en euros : l’écran fixe « À l’unité », quantité « 1 » et unité « € ».
   - « Statut » : « Actif », « En commande », « Inactif » ou « Indisponible ». Un produit « Inactif » disparaît de la caisse mais reste dans le catalogue et dans l’historique.
   - « Condition de vente » : « Sur place », « Sur commande » ou « Les deux ».
3. **Rayon.** Choisissez-le dans la liste (elle est classée par univers). Le « Code » du produit se remplit alors tout seul : univers, rayon, puis un numéro de séquence.
4. **Codes-barres.** Tapez le code-barres du produit (EAN-13 ou EAN-8). S’il y en a plusieurs, séparez-les par un espace. Le plus simple est de le scanner dans la case.
5. **Qualités.** Cochez « Local », « Bio », « Saisonnier » ou « Courant ». « Local » et « Bio » demandent des justificatifs : [détails](aide:information-du-consommateur).
6. **Visible dans la boutique en ligne.** Décochez pour masquer ce produit de la boutique, sans toucher à sa vente en caisse.
7. Le bloc « Information du consommateur » (produits alimentaires) : [détails](aide:information-du-consommateur).
8. Le bloc « Vente et prix » : mode de vente, prix d’achat, TVA, prix de vente : [détails](aide:tva-et-prix-de-vente). Renseignez aussi :
   - « Stock minimum » : sous ce seuil, le produit apparaît dans les produits à commander de [Stock](aide:stock-pertes-et-valorisation) ;
   - « Fournisseur » et « Réf. fournisseur » (la référence de son catalogue) ;
   - « Vente », « Quantité unitaire » et « Unité » pour un produit au poids ou au volume.
9. **Bouton de caisse.** « Onglet » (la page de boutons de la caisse), « Libellé du bouton » et « Ordre » placent le produit sur l’écran de la caisse.
10. Cliquez sur « Créer le produit ». Le produit entre dans la file des étiquettes à imprimer : [détails](aide:etiquettes).

## Modifier un produit

Ouvrez la fiche depuis [Produits](app:/catalogue), changez ce qu’il faut, puis « Enregistrer » : le message « Produit enregistré. » confirme. Seuls les champs modifiés sont envoyés.

- **Le code** ne change plus une fois le produit vendu (« Non modifiable : produit déjà vendu. »).
- **Une photo** : dans « Image », « Choisir une image » (PNG, JPEG ou WebP, 1 Mo au plus). Elle s’enregistre tout de suite : « Photo enregistrée : il n’est pas nécessaire de cliquer sur « Enregistrer ». »
- **Un changement de prix de vente** remet le produit dans la file des étiquettes.
- **« Historique des prix »** (colonne de droite) : date et prix de vente de chaque changement de prix, du plus récent au plus ancien, avec 50 lignes au plus. Chaque changement est conservé avec son auteur et son origine (fiche, réception, import, mise à jour en masse).
- **« Mouvements de stock »** (marchandises) : chaque entrée et sortie, avec le solde. « Corriger » ajoute ou retire une quantité : indiquez « ± qté » et un « Motif ». Pour recompter tout un rayon, préférez l’[inventaire](aide:inventaire).
- Désactiver un produit : passez son statut à « Inactif ».

## Règles et contrôles

| Règle                                                  | Pourquoi                                           | Ce que vous verrez                                                                                                                                    |
| ------------------------------------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Un nom est obligatoire.                                | Un produit sans nom est introuvable.               | « Nom requis. »                                                                                                                                       |
| Choisir un rayon ou saisir un code.                    | Le code identifie le produit en caisse.            | « Choisissez un rayon ou saisissez un code. »                                                                                                         |
| Code de 5 ou 6 chiffres, unique.                       | Deux produits ne peuvent pas avoir le même code.   | « Code à 5 ou 6 chiffres. » ; « Le code 123456 est déjà utilisé. »                                                                                    |
| Le code d’un produit déjà vendu ne change plus.        | Les anciens tickets y font référence.              | « Le code d’un produit déjà vendu ne peut plus changer. »                                                                                             |
| Un rayon contient au plus 999 produits.                | Le code a trois chiffres de séquence.              | « Le rayon 123 est plein (999 produits). »                                                                                                            |
| Code-barres valide et unique.                          | Une erreur de lecture vendrait le mauvais produit. | « Code-barres invalide (clé de contrôle EAN-13 ou EAN-8). » ; « Code-barres en double. » ; « Le code-barres … est déjà attribué à un autre produit. » |
| Une image doit être une vraie image PNG, JPEG ou WebP. | Sécurité.                                          | « Image PNG, JPEG ou WebP attendue. »                                                                                                                 |
| Quelqu’un d’autre a modifié la fiche entre-temps.      | Éviter d’écraser son travail.                      | « La fiche a été modifiée entre-temps. Rechargez-la avant d’enregistrer. »                                                                            |
| Les autres contrôles (prix, TVA, mentions légales).    | Obligations légales et règles de l’association.    | Voir [Règles et contrôles du catalogue](aide:regles-et-controles-du-catalogue).                                                                       |

Quand une valeur est refusée, l’écran affiche « Certaines valeurs sont invalides : » suivi de la liste, champ par champ.

## Si ça ne marche pas

Consultez [Que faire si… au catalogue](aide:que-faire-si-catalogue).
