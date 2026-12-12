---
title: Règles et contrôles de la caisse
module: caisse
roles: [CAISSE]
rules: [R-VTE-09, R-VTE-12, R-CAG-04, R-SES-02, R-SES-07]
related: [encaisser-une-vente, annuler-ou-rembourser-un-ticket, cloturer-la-caisse]
updated: 2026-12-12
---

## À quoi ça sert

Cette page rassemble ce que la caisse **refuse** (obligation légale ou règle de l’association) et ce qu’elle **signale** sans jamais bloquer. Les détails sont dans chaque fiche.

## Ce que la caisse refuse

| Règle                                                            | Pourquoi                                             | Message                                                 |
| ---------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------- |
| Espèces au-delà de 1 000 € sur un règlement ou un remboursement. | Loi : article D112-3 du code monétaire et financier. | « Un paiement en espèces ne peut dépasser 1000.00 € … » |
| Cagnotte insuffisante.                                           | Le découvert autorisé est de 0 € par défaut.         | « Solde de cagnotte insuffisant (…). »                  |
| Cagnotte sans adhérent.                                          | La cagnotte appartient à un foyer.                   | « Le paiement par cagnotte exige un adhérent. »         |
| Ticket non soldé.                                                | Un ticket se valide quand tout est payé.             | Le bouton « Valider le ticket » reste grisé.            |
| Adhérent inactif ou archivé.                                     | Compte fermé.                                        | « … ne peut pas acheter. »                              |
| Ventes pendant l’inventaire.                                     | Le stock compté ne doit pas bouger.                  | « Ventes suspendues : inventaire en cours. »            |
| Annulation d’un ticket d’une autre session.                      | Sessions passées comptées.                           | « …seul un administrateur peut l’annuler… »             |
| Avoir supérieur à ce qui a été vendu ou payé.                    | Pas d’argent créé.                                   | « …pas plus que ce qui a été vendu. »                   |
| Clôture sans réseau.                                             | Totaux calculés par le serveur.                      | « La clôture nécessite le réseau… »                     |

## Ce que la caisse signale sans bloquer

Avant de payer, la fenêtre « Vérifiez avant d’encaisser » liste ce qui sort de l’ordinaire. « Corriger le ticket » revient en arrière, « C’est correct, encaisser » continue. Les seuils par défaut (modifiables par les responsables) :

| Contrôle                               | Seuil par défaut                          |
| -------------------------------------- | ----------------------------------------- |
| Quantité très grande                   | plus de 50                                |
| Montant d’une ligne                    | plus de 150 €                             |
| Montant du ticket                      | plus de 300 €                             |
| Prix appliqué éloigné du prix habituel | plus de 50 % d’écart, ou un produit à 0 € |
| Remise élevée                          | plus de 30 % de la ligne                  |
| Monnaie à rendre élevée                | plus de 50 €                              |

D’autres contrôles ne s’affichent pas à la caisse mais préviennent les responsables : versement élevé sur une cagnotte (200 €), écart de caisse (5 €), horloge du poste très en avance ou en retard, caisse restée ouverte plus de 24 h.

## Qui peut quoi

- **Forcer un découvert de cagnotte** : seulement la personne connectée qui a le rôle de gestion des adhérents, et seulement si elle tient elle-même la caisse. L’action est journalisée.
- **Annuler un ticket d’une session passée** : un administrateur.
- **Corriger une clôture** : un responsable.
