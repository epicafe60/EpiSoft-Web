---
title: Règles et contrôles des approvisionnements
module: appros
roles: [APPROS]
related: [commander, recevoir-une-commande, factures-fournisseurs, inventaire]
updated: 2026-12-12
---

## À quoi ça sert

Cette page résume ce que l’application **refuse** (obligation légale ou règle de l’association) et ce qu’elle **signale** sans bloquer.

## Ce qui est refusé

| Règle                                                                                                                  | Pourquoi                                                       |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| TVA saisie à la main qui ne correspond pas au taux.                                                                    | Décision de l’association : la TVA se calcule toujours.        |
| Produit alimentaire reçu sans numéro de lot ou sans date limite (sauf fruits et légumes, ou produit sans lot imprimé). | Traçabilité alimentaire (règlement CE 178/2002).               |
| Livraison en plus sans confirmation.                                                                                   | Éviter une saisie fautive de quantité.                         |
| Perte ou correction qui rend le stock négatif.                                                                         | Le stock réel ne peut pas être négatif.                        |
| Facture sans n° de pièce, TVA incohérente, ou plus de 100 000 €.                                                       | Qualité de la comptabilité.                                    |
| Modification d’une facture réglée ou annulée.                                                                          | La comptabilité est déjà passée : on annule puis on ressaisit. |
| Espèces au-delà de 1 000 € pour un paiement.                                                                           | Code monétaire et financier, article D112-3.                   |
| Suppression d’une commande envoyée.                                                                                    | Elle fait partie de l’historique : on l’annule.                |

## Ce qui est signalé sans bloquer

| Signal                                  | Seuil par défaut                          |
| --------------------------------------- | ----------------------------------------- |
| Prix d’achat qui varie à la réception   | plus de 20 %                              |
| Commande sous le minimum du fournisseur | minimum fixé sur la fiche fournisseur     |
| Écart d’inventaire par produit          | plus de 30 % du théorique ou plus de 50 € |
| Écart d’inventaire total                | plus de 200 €                             |
| Vente sous le prix d’achat              | motif demandé et conservé                 |

Les seuils sont réglables par les responsables.
