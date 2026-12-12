---
title: Commander dans la boutique et suivre mes commandes
module: general
roles: []
routes: [/boutique]
rules: [R-PRE-01, R-PRE-03]
related: [mon-foyer, glossaire]
start: true
order: 4
updated: 2026-12-12
---

## À quoi ça sert

La boutique permet de **composer un panier chez soi** et de le faire préparer par l’épicerie. On ne paie pas en ligne : on **règle au retrait**, à la caisse, au prix du jour. Dans le menu, cliquez sur « Boutique ».

Les bénévoles qui préparent les commandes trouvent leur écran dans [Préparer les précommandes](aide:preparer-les-precommandes).

## Pas à pas

### Choisir les produits

1. Tapez un nom dans « Rechercher un produit… » pour filtrer la liste, ou choisissez un « Rayon » (la liste « Tous les rayons » n’apparaît que s’il y a plusieurs rayons).
2. Chaque fiche montre le prix. Pour un produit vendu au poids ou au volume, le prix est suivi de l’unité (« / kg », « / L », etc.). La rubrique « Allergènes et ingrédients » se déplie pour les produits alimentaires ; « Bio » et « Local » s’affichent quand ils s’appliquent.
3. Indiquez la quantité : 1 par défaut, 0,5 pour un produit au poids ou au volume. Cliquez sur « Ajouter ».
4. Le cœur met le produit en favori : il apparaît alors dans « Mes favoris », en tête de liste.
5. « Donner un avis » (ou la note moyenne) ouvre les avis sur le produit : choisissez des étoiles, ajoutez un « Commentaire (facultatif) », puis « Envoyer mon avis ». Votre avis est publié après modération.

### Valider le panier

Le cadre « Mon panier » se trouve à droite (en dessous sur un téléphone).

1. Ajustez les quantités avec les boutons « − » et « + » (par pas de 1, ou de 0,25 pour un produit au poids ou au volume), ou supprimez une ligne avec la corbeille. Votre panier est gardé dans ce navigateur : vous pouvez fermer la page et revenir.
2. Le « Total estimé » est **indicatif** : « Prix indicatifs : le montant final est celui du jour, en caisse. »
3. Choisissez la « Date de retrait souhaitée » (par défaut dans 3 jours ; pas avant aujourd’hui).
4. Ajoutez si besoin un « Message pour l’équipe (facultatif) » (300 caractères au plus).
5. Cliquez sur « Valider ma commande ». Le message « Votre commande PC-… est enregistrée. Vous la réglerez au retrait. » confirme, avec son numéro.

### Suivre mes commandes

Sous la boutique, « Mes commandes » liste vos commandes avec leur numéro, leur état, la date de retrait, le total estimé et le détail.

| État    | Ce que ça veut dire                                                  |
| ------- | -------------------------------------------------------------------- |
| Reçue   | Votre commande est enregistrée, l’équipe ne l’a pas encore préparée. |
| Prête   | La commande est préparée, elle vous attend.                          |
| Retirée | Vous l’avez retirée et réglée à la caisse.                           |
| Annulée | La commande n’est plus à préparer.                                   |

- « Commander à nouveau » remet les produits de cette commande dans votre panier.
- « Annuler » n’existe que tant que la commande est « Reçue ». Une fenêtre demande « Annuler la commande PC-… ? » : « Les produits ne seront pas préparés. » ; choisissez « Annuler la commande » ou « Garder la commande ». Une commande déjà « Prête » ne s’annule plus ici : prévenez l’épicerie.
- Quand la commande passe à « Prête », vous êtes prévenu par courriel si votre fiche a une adresse, et par notification si vous l’avez activée dans [Mon foyer](app:/mon-foyer).

### Retirer la commande

Venez à l’épicerie à la date prévue et dites que vous avez une précommande : le caissier la charge sur le ticket (voir [Retirer une précommande à la caisse](aide:precommandes-en-caisse)) et vous réglez normalement : espèces, chèque, carte ou cagnotte. L’état passe alors à « Retirée ».

### Commander pour un adhérent

Un bénévole qui a à la fois le rôle Adhérents et un rôle de commandes en ligne voit, dans le panier, le champ « Commande pour un adhérent (facultatif) » : tapez un nom ou un numéro (2 lettres au moins), choisissez la personne. « La commande sera au nom de cet adhérent. »

## Règles et contrôles

| Règle                                                              | Pourquoi                                                       | Ce que vous verrez                                                                                  |
| ------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| La boutique peut être fermée par un administrateur.                | L’épicerie peut suspendre les commandes en ligne.              | « La boutique en ligne est fermée pour le moment. Revenez plus tard, ou passez à l’épicerie. »      |
| Seuls les produits ouverts à la commande sont proposés.            | Ne pas promettre ce qui ne se commande pas.                    | « Aucun produit n’est proposé à la commande pour l’instant. » ou « Aucun produit dans ce rayon. »   |
| La date de retrait ne peut pas être passée.                        | On ne prépare pas pour hier.                                   | « La date de retrait ne peut pas être passée. »                                                     |
| Un produit retiré de la vente depuis l’ajout au panier est refusé. | Les produits peuvent changer entre le panier et la validation. | « Certains produits ne sont plus disponibles à la commande. » : retirez-les du panier et revalidez. |
| Le panier ne peut pas être vide ni avoir une quantité nulle.       | Une commande sans produit n’a pas de sens.                     | « Le panier est vide. » ou « Quantité invalide. »                                                   |
| La commande se règle au retrait, au prix du jour.                  | Le prix peut changer entre la commande et le retrait.          | « Prix indicatifs : le montant final est celui du jour, en caisse. »                                |
| Vous n’annulez vous-même que la commande « Reçue ».                | Ensuite l’équipe la prépare.                                   | Le bouton « Annuler » disparaît ; pour une commande « Prête », contactez l’épicerie.                |
| Au plus 10 commandes par minute.                                   | Éviter qu’un script remplisse la liste des bénévoles.          | Un message de limitation : attendez une minute.                                                     |

## Si ça ne marche pas

- **Un produit habituel n’apparaît pas** : il n’est pas ouvert à la commande en ligne (ou son rayon ne l’est pas, ou les informations alimentaires ne sont pas complètes). Demandez-le à l’épicerie.
- **« Certains produits ne sont plus disponibles à la commande. »** : supprimez de votre panier les produits concernés, puis validez de nouveau.
- **Mon panier a disparu** : il est gardé dans le navigateur de cet appareil ; sur un autre appareil ou après effacement des données du navigateur, il est vide.
- **Je veux changer ma commande** : annulez-la tant qu’elle est « Reçue » et recommencez, ou parlez-en à l’épicerie.
- **Je n’ai pas reçu de message « Prête »** : le courriel dépend de l’adresse de votre fiche ; regardez aussi « Mes commandes », qui montre l’état à jour.
