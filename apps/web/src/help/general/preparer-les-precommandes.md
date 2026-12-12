---
title: Préparer les précommandes
module: precommandes
roles: [COMMANDES_EN_LIGNE, COMMANDES_GESTION]
routes: [/precommandes]
rules: [R-PRE-01, R-PRE-02, R-PRE-03]
related: [commander-dans-la-boutique, precommandes-en-caisse]
updated: 2026-12-12
---

## À quoi ça sert

Quand un adhérent valide un panier dans la [boutique](aide:commander-dans-la-boutique), la commande arrive dans [Précommandes](app:/precommandes). Les bénévoles la préparent, la marquent « Prête », puis elle est retirée et réglée à la caisse. Les quantités encore demandées par les commandes ouvertes s’ajoutent aussi aux suggestions de commande aux fournisseurs.

Avec le rôle « Commandes en ligne » vous consultez la liste ; avec « Gestion des commandes » vous changez aussi l’état.

## Pas à pas

1. Ouvrez « Précommandes » dans le menu. Par défaut, le filtre « État » est sur « À préparer ou prêtes » ; les autres choix sont Reçue, Prête, Retirée, Annulée.
2. Le tableau donne la date de « Retrait », le « N° », l’« Adhérent », l’« État » et le « Total ». Cliquez sur un en-tête pour trier.
3. Cliquez sur le numéro pour ouvrir « Commande PC-… » : les produits, les quantités, le « Total estimé » et le message laissé par le client.
4. Préparez les produits, puis cliquez sur « Marquer prête » : le client est prévenu par courriel (s’il a une adresse) et par notification (s’il les a activées).
5. Une erreur de préparation ? « Remettre à préparer » ramène la commande à « Reçue ».
6. Le client annule ? Ou vous devez annuler : « Annuler la commande » puis confirmez dans « Annuler cette commande ? ».
7. Au retrait, ouvrez la caisse et choisissez « Précommandes » : le ticket se remplit seul ([Retirer une précommande à la caisse](aide:precommandes-en-caisse)). La commande passe à « Retirée ».

## Règles et contrôles

| Règle                                                                                                                                                                                                     | Pourquoi                                                             | Ce que vous verrez                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Une commande « Reçue » devient « Prête » ou « Annulée » ; une commande « Prête » peut revenir à « Reçue », devenir « Retirée » (à la caisse) ou « Annulée ». « Retirée » et « Annulée » sont définitives. | Suivre le cycle de la commande.                                      | « Ce changement d’état n’est pas possible. »                                                                                                                                                                       |
| Une commande se retire à la caisse, pas sur cet écran.                                                                                                                                                    | Le retrait fait le ticket, le stock et le paiement.                  | « Une précommande est retirée depuis la caisse. »                                                                                                                                                                  |
| Seul un administrateur peut clôturer à la main une commande comme retirée.                                                                                                                                | Cette clôture ne crée ni ticket, ni mouvement de stock, ni paiement. | Le bouton « Clôturer (retirée) » (administrateur seulement) demande « Clôturer comme retirée ? » : « La commande sera marquée retirée sans ticket de caisse : le stock et le paiement ne seront pas enregistrés. » |
| Changer l’état demande le rôle « Gestion des commandes ».                                                                                                                                                 | Limiter qui peut modifier les commandes.                             | Sans ce rôle, les boutons d’action n’apparaissent pas.                                                                                                                                                             |
| Une annulation demande confirmation.                                                                                                                                                                      | Éviter un clic malheureux.                                           | « Annuler cette commande ? » avec « Annuler la commande » ou « Garder la commande ».                                                                                                                               |

## Si ça ne marche pas

- **« Aucune précommande. »** : rien dans l’état choisi. Changez le filtre « État ».
- **Je ne vois pas les boutons « Marquer prête » ou « Annuler la commande »** : il faut le rôle « Gestion des commandes » (demandez à un administrateur).
- **Le client dit n’avoir rien reçu** : le courriel n’est envoyé que si sa fiche a une adresse ; la notification seulement s’il l’a activée. Il voit l’état « Prête » dans « Mes commandes » de la [boutique](aide:commander-dans-la-boutique).
- **La commande n’apparaît pas à la caisse** : voir [Retirer une précommande à la caisse](aide:precommandes-en-caisse) (la liste vient du serveur, le réseau est nécessaire).
