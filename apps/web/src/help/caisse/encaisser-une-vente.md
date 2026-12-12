---
title: Encaisser une vente
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-VTE-03, R-VTE-04, R-VTE-05, R-VTE-08, R-VTE-09, R-VTE-15, R-CAG-04, R-CAG-05, R-MBR-03]
related:
  [adherent-de-passage, recharger-une-cagnotte, regles-et-controles-de-la-caisse, caisse-hors-ligne]
updated: 2026-12-12
---

## À quoi ça sert

Enregistrer ce que le client achète et comment il paie. Un ticket validé met à jour le stock et, si besoin, la cagnotte du foyer.

## Pas à pas

1. **L’adhérent.** Dans la zone « Adhérent : nom, n° ou badge… », tapez une partie du nom, le numéro ou passez le badge, puis cliquez sur la personne. Sa cagnotte et la fin de son adhésion s’affichent. Sans adhérent : [adhésion de passage](aide:adherent-de-passage).
2. **Les produits.** Dans la barre de saisie (touche F2), scannez un code-barres, tapez un code ou un nom, puis Entrée ou « OK ». Si plusieurs produits correspondent, choisissez dans la liste. Vous pouvez aussi cliquer sur les boutons-images des onglets. Le dernier produit ajouté s’affiche en haut de la liste du ticket.
3. **Les quantités.** Scanner deux fois le même produit, au même prix, augmente la quantité de la ligne. Un produit au poids ou au volume ouvre un champ de quantité (3 décimales au plus). Une étiquette de balance est reconnue toute seule.
4. **Corriger une ligne.** Cliquez sur la ligne : quantité, prix unitaire, remise (en euros, par exemple 2,50, ou en pourcentage, par exemple 10 %). Une ligne dont le prix a été changé est marquée « (prix modifié) ».
5. **Un don.** Le bouton « Don » ajoute une ligne dont vous tapez le montant.
6. **Mettre en attente** (touche F8, bouton « Attente ») : le ticket est rangé et un nouveau commence. Vous pouvez en avoir plusieurs et les reprendre ; ils survivent à un rechargement de la page.
7. **Encaisser** (touche F4) : la fenêtre « Règlement » s’ouvre.
8. **Régler.** Choisissez un mode (aucun n’est présélectionné), vérifiez le montant, « Ajouter ». Pour un paiement en plusieurs fois (par exemple espèces puis carte), recommencez : le reste à payer est recalculé. La corbeille retire un règlement saisi.
9. **Valider le ticket** quand « Reste à payer » est à 0,00 €. Le message « Ticket … enregistré. » confirme, avec la monnaie à rendre s’il y en a.

Si l’adhérent a une adresse électronique, le ticket lui est envoyé par courriel avec le solde de la cagnotte avant et après.

## Payer avec la cagnotte

Le mode « Cagnotte » n’est proposé que pour un adhérent. Il débite le foyer entier, quel que soit le membre qui achète. L’écran montre le solde estimé. Si le solde ne couvre pas le montant, le règlement est refusé : « Solde de cagnotte insuffisant (…). » Un adhérent qui a le rôle de gestion des adhérents, et qui tient lui-même la caisse, peut cocher « Forcer le découvert (journalisé) » : l’opération est alors enregistrée avec son nom.

La cagnotte s’affiche en vert quand elle couvre le ticket, en rouge sinon. L’écran propose un versement si elle est négative, insuffisante pour ce ticket, ou basse (moins de 5 €).

## Payer en espèces et rendre la monnaie

Tapez la somme remise par le client : la monnaie à rendre s’affiche en grand. Pour un adhérent, la case « Verser la monnaie (…) sur la cagnotte » évite de rendre les pièces. Si la monnaie dépasse 50 €, il faut cocher « J’ai vérifié la somme remise et la monnaie » avant de valider.

## Règles et contrôles

| Règle                                                      | Pourquoi                                                     | Ce que vous verrez                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Un adhérent (ou une adhésion de passage) d’abord.          | Chaque vente est rattachée à une personne ou à une adhésion. | « Choisissez d’abord l’adhérent, ou lancez une adhésion de passage. » (réglage de l’association)                                           |
| Un adhérent inactif ou archivé ne peut pas acheter.        | Son compte est fermé.                                        | « … est inactif et ne peut pas acheter. » ou « … est archivé et ne peut pas acheter. »                                                     |
| Les non-adhérents peuvent être refusés.                    | Choix de l’association.                                      | « La vente aux non-adhérents est désactivée : choisissez un adhérent. »                                                                    |
| L’adhésion expirée peut bloquer la vente.                  | Choix de l’association.                                      | « Adhésion expirée : ajoutez l’adhésion au ticket. »                                                                                       |
| Pas de vente pendant un inventaire.                        | Le stock compté ne doit pas bouger.                          | « Ventes suspendues : inventaire en cours. »                                                                                               |
| Une quantité, un prix ou une remise invalide est refusé.   | Éviter les fautes de frappe grossières.                      | « Quantité invalide. », « Prix invalide. », « Remise invalide. », « La remise dépasse le montant de la ligne. »                            |
| Les espèces ne peuvent pas dépasser 1 000 € par ticket.    | Loi : article D112-3 du code monétaire et financier.         | « Un paiement en espèces ne peut dépasser 1000.00 € (art. D112-3 du code monétaire et financier) : réglez le surplus par un autre moyen. » |
| Le virement n’est proposé que si l’association l’a activé. | Réglage.                                                     | Le bouton « Virement » n’apparaît pas.                                                                                                     |
| Quelque chose d’inhabituel sur le ticket.                  | Attraper une faute de frappe (un 100 à la place d’un 10).    | « Vérifiez avant d’encaisser » : jamais bloquant, voir [règles et contrôles](aide:regles-et-controles-de-la-caisse).                       |

## Si ça ne marche pas

Voir [Que faire si… à la caisse](aide:que-faire-si-a-la-caisse).
