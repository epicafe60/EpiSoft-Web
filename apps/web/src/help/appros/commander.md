---
title: Préparer et envoyer une commande fournisseur
module: appros
roles: [APPROS]
routes: [/appros/commandes, /appros/commandes/$id]
rules: [R-CMD-01, R-CMD-02, R-CMD-03, R-CMD-04, R-CMD-07, R-CMD-08]
related: [recevoir-une-commande, fournisseurs, stock-pertes-et-valorisation]
updated: 2026-12-12
---

## À quoi ça sert

Une commande liste ce qu’on demande à un fournisseur, avec les quantités et les prix d’achat attendus. Elle passe par des états : **Brouillon** → **Envoyée** → **Partiellement reçue** ou **Reçue** → éventuellement **Soldée**. Elle peut aussi être **Annulée**.

## Pas à pas

1. Dans [Commandes](app:/appros/commandes), choisissez le fournisseur dans « Nouvelle commande pour ». La commande est préparée avec ses produits actifs et une **quantité suggérée** : ce qui manque pour atteindre le stock minimum, en tenant compte des précommandes.
2. Ajustez dans « Lignes de la commande » : quantité (« Qté Commande »), prix d’achat HT (« PA HT unitaire ») ou TTC (« PA TTC unitaire »). Le prix manquant est calculé avec la TVA du produit. Mettre une quantité à 0 retire la ligne. Les totaux HT, TVA et TTC se recalculent.
3. « Enregistré. » s’affiche quand les modifications sont sauvegardées. Tant que la commande est en brouillon, vous pouvez la supprimer (« Supprimer la commande … ? »).
4. **Envoyer par courriel** : l’adresse du fournisseur est préremplie, le texte est modifiable, le bon de commande PDF est joint. La commande passe à « Envoyée » et garde la date et le destinataire. « Renvoyer par courriel » est possible ensuite.
5. Si le fournisseur n’a pas de courriel : « Le fournisseur n’a pas de courriel : saisissez une adresse. »

Les bons de commande partent de la boîte « pro » de l’association quand elle est configurée.

## Où trouver ce qui est à commander

Dans [Stock](app:/appros/stock), le cadre « À commander (stock sous le minimum) » liste les produits sous leur minimum, classés par fournisseur, avec un bouton qui prépare la commande.

## Règles et contrôles

| Règle                                                    | Pourquoi                                          | Ce que vous verrez                                                                                                                                                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une commande vide ne s’envoie pas.                       | Rien à demander.                                  | « La commande est vide. »                                                                                                                                                                                                             |
| Sous le minimum du fournisseur, on demande confirmation. | Il peut refuser ou facturer le transport.         | « Commande sous le minimum du fournisseur » : « Cette commande fait … HT, le fournisseur demande au moins … HT. » avec « Envoyer quand même ».                                                                                        |
| Seule une commande en brouillon ou annulée se supprime.  | Une commande envoyée fait partie de l’historique. | « Seule une commande en brouillon ou annulée peut être supprimée. »                                                                                                                                                                   |
| Une commande déjà reçue ne s’annule pas.                 | Le stock a déjà bougé.                            | « Une commande déjà reçue ne peut pas être annulée. »                                                                                                                                                                                 |
| Annuler une commande envoyée : confirmation.             | Elle ne sera plus attendue.                       | « Annuler cette commande ? Elle ne sera plus attendue du fournisseur. »                                                                                                                                                               |
| Courriels désactivés ou serveur d’envoi non configuré.   | Réglage de l’administration.                      | « L’envoi des courriels est désactivé… ce courriel sera enregistré dans le journal comme « Non envoyé » et ne partira pas. » ou « Le compte d’envoi (SMTP) n’est pas configuré sur le serveur : le courriel restera « En attente ». » |

La liste des commandes se filtre par fournisseur, état et période, avec son total (hors annulées) et un export Excel.
