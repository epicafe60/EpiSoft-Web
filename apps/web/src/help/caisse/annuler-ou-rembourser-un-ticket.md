---
title: Annuler ou rembourser un ticket
module: caisse
roles: [CAISSE]
routes: [/caisse/operations]
rules: [R-VTE-12, R-VTE-17]
related: [encaisser-une-vente, regles-et-controles-de-la-caisse, que-faire-si-a-la-caisse]
updated: 2026-12-12
---

## À quoi ça sert

Un ticket validé ne se modifie jamais : on le **neutralise** par un ticket d’annulation, ou on rend une partie de la marchandise par un **avoir**. Dans les deux cas le stock et la cagnotte sont remis en cohérence et tout reste visible dans le journal.

Ces actions se font dans [Opérations du jour](app:/caisse/operations) : cliquez sur le numéro du ticket pour l’ouvrir.

## Annuler un ticket entier

1. Ouvrez le ticket.
2. Dans « Motif de l’annulation », écrivez pourquoi (facultatif mais utile).
3. « Annuler ce ticket » puis confirmez : « Un ticket d’annulation est créé : il remet le stock et la cagnotte comme avant la vente. »

Le ticket reste affiché, barré, et n’entre plus dans aucun total.

## Rembourser une partie : l’avoir

1. Ouvrez le ticket, puis « Établir un avoir (retour partiel) ».
2. Pour chaque ligne rendue, tapez la quantité rendue.
3. Écrivez le **motif du retour** (au moins 3 caractères).
4. Choisissez le **remboursement par** : un moyen utilisé sur le ticket, ou la cagnotte si le ticket a un adhérent.
5. Laissez cochée « Remettre en stock » si la marchandise est revendable ; décochez-la si elle est perdue (périmée, abîmée) : elle est alors comptée en perte.
6. « Établir l’avoir de … € » puis confirmez : « Un avoir ne s’efface pas. »

Le serveur recalcule le montant : vous voyez une estimation à l’écran, le montant définitif est le sien.

## Imprimer un duplicata

« Imprimer un duplicata » réimprime le ticket avec la mention « DUPLICATA » et son rang (1, 2…). Chaque duplicata est compté. Cela marche aussi hors ligne.

## Règles et contrôles

| Règle                                                                               | Pourquoi                                         | Ce que vous verrez                                                                                               |
| ----------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| On annule seulement les tickets de la session en cours.                             | Les sessions passées sont clôturées et comptées. | « Ce ticket appartient à une autre session de caisse : seul un administrateur peut l’annuler (Administration). » |
| Un ticket annulé ne peut plus l’être, ni être remboursé.                            | Éviter de rendre deux fois.                      | « Ce ticket est déjà annulé. » / « Ce ticket est annulé : il n’y a plus rien à rembourser. »                     |
| Un ticket remboursé en partie ne s’annule plus : on fait un avoir pour le reste.    | Garder des montants cohérents.                   | « Ce ticket a déjà été remboursé en partie : établissez un avoir pour le reste. »                                |
| Un ticket d’annulation et un avoir ne s’annulent pas.                               | Ils sont eux-mêmes des corrections.              | « Un ticket d’annulation ne peut pas être annulé. » / « Un avoir ne peut pas être annulé. »                      |
| Au moins une ligne, jamais plus que ce qui a été vendu (avoirs précédents compris). | Ne rendre que ce qui a été acheté.               | « Indiquez la quantité rendue d’au moins une ligne. » / « Ligne « … » : pas plus que ce qui a été vendu. »       |
| Un motif est obligatoire pour un avoir.                                             | Savoir pourquoi on a remboursé.                  | « Indiquez le motif du retour. »                                                                                 |
| On ne rembourse pas plus que ce qui a été payé par ce moyen.                        | Pas d’argent créé.                               | « Le remboursement dépasse ce qui a été payé par ce moyen : choisissez-en un autre. »                            |
| Rembourser en cagnotte exige un adhérent avec un foyer.                             | La cagnotte appartient au foyer.                 | « Un remboursement en cagnotte exige un adhérent rattaché à un foyer. »                                          |
| Les remboursements en espèces suivent aussi la limite légale de 1 000 €.            | Article D112-3 du code monétaire et financier.   | « Un paiement en espèces ne peut dépasser 1000.00 € … »                                                          |

## Si ça ne marche pas

Un avoir ou une annulation faits hors ligne attendent le retour du réseau. S’ils sont refusés, ils apparaissent en haut de l’écran : « N refusé(s) : voir ». Voir [Que faire si… à la caisse](aide:que-faire-si-a-la-caisse).
