---
title: Recevoir une livraison
module: appros
roles: [APPROS]
routes: [/appros/commandes/$id]
rules: [R-CMD-05, R-CMD-06]
related: [lot-et-date-limite, factures-fournisseurs, commander, regles-et-controles-des-appros]
updated: 2026-12-12
---

## À quoi ça sert

La réception enregistre ce que le fournisseur a **vraiment** livré : quantités, prix, lots et dates limites. C’est elle qui augmente le stock (jamais en écrasant : elle ajoute) et qui met à jour la valeur du stock.

## Pas à pas

1. Ouvrez la commande dans [Commandes](app:/appros/commandes) et cliquez sur « Réceptionner ».
2. Vérifiez la **date de réception**.
3. Pour chaque ligne, la colonne « Attendu » montre ce qui reste à livrer. Tapez la quantité **reçue** (laissez 0 ce qui n’est pas arrivé).
4. Contrôlez le **prix réel** : « PA HT réel » ou « PA TTC réel » (tapez l’un, l’autre se calcule avec la TVA du produit), ou « Total TTC ligne » si vous recopiez un ticket de caisse. La TVA n’est jamais saisie : elle est calculée.
5. Pour un produit alimentaire préemballé, remplissez « Lot et DLC » : voir [lot et date limite](aide:lot-et-date-limite).
6. « Mettre à jour la fiche produit » (non coché par défaut) : coché, le prix reçu devient le prix d’achat de la fiche (PA HT, TVA, PA TTC). Sinon la fiche n’est jamais touchée.
7. « Nouveau PV » propose un prix de vente selon la marge cible ; vous pouvez l’accepter ou le changer.
8. Pour un produit livré qui n’était pas commandé, ajoutez-le à la réception.
9. Cochez « Solder la commande : ne pas attendre le reliquat » si le fournisseur ne livrera pas le reste. Sinon la commande reste « Partiellement reçue ».
10. Si des lignes sont en rouge, cochez « J’ai vérifié les prix et les quantités avec le bon de livraison », puis validez.

## Livraison en plus

Si vous recevez plus que prévu sur une ligne commandée, l’écran dit : « Plus que prévu : N attendu(s). La commande sera mise à jour. » La quantité commandée de la ligne passe à ce qui a été reçu et les totaux de la commande sont recalculés. Sans cette confirmation, le serveur refuse.

## Corriger une réception validée

Un responsable peut corriger les quantités et les prix d’une réception déjà validée (« Corriger la réception ») : « Le stock est ajusté de la différence et la correction est journalisée. » Une quantité à 0 annule ce que la ligne avait apporté au stock. Cela n’est plus possible une fois qu’une facture réglée inclut cette réception.

## Règles et contrôles

| Règle                                                                                  | Pourquoi                                                               | Ce que vous verrez                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| La TVA se calcule, elle ne se tape pas.                                                | Le prix HT, la TVA et le TTC doivent toujours être cohérents.          | « Le PA TTC ne peut pas être inférieur au PA HT. » ; « Le montant de TVA ne correspond pas au taux de … du produit : il se calcule (HT × taux = …). » |
| Quantité positive, prix à 4 décimales au plus.                                         | Éviter les fautes de frappe.                                           | « La quantité doit être positive. » ; « Prix invalide (4 décimales au plus). »                                                                        |
| Au moins une ligne reçue.                                                              | Une réception vide n’a pas de sens.                                    | « Aucune quantité reçue. »                                                                                                                            |
| Une même ligne de commande ne figure qu’une fois.                                      | Éviter de compter deux fois.                                           | « Une même ligne de commande apparaît deux fois dans la réception. »                                                                                  |
| Prix d’achat inhabituel signalé (variation de plus de 20 % par défaut, ou prix à 0 €). | Attraper une erreur de prix.                                           | « Prix d’achat à 0 €. » ; « Prix d’achat … € → … € (+… %). » (ne bloque pas, demande la case de vérification)                                         |
| Vendre sous le prix d’achat demande un motif.                                          | Article L442-5 du code de commerce : le motif est conservé au journal. | Champ « Motif de vente sous le prix d’achat »                                                                                                         |
| Une commande reçue ou annulée ne se réceptionne plus.                                  | Évite les doubles réceptions.                                          | « Cette commande ne peut plus être réceptionnée. »                                                                                                    |
| Lot et date limite des produits alimentaires.                                          | Règlement européen sur la sécurité des aliments.                       | Voir [lot et date limite](aide:lot-et-date-limite).                                                                                                   |
