---
title: Annuler une action depuis le journal
module: admin
roles: [ADMIN]
rules: [R-ADM-06, R-CPT-05]
related: [journal-d-audit, que-faire-si-pour-les-responsables, annuler-ou-rembourser-un-ticket]
order: 110
updated: 2026-12-12
---

## À quoi ça sert

Une erreur de gestion (mauvais foyer, mauvais prix, rôle donné par erreur…) se défait depuis le [journal d’audit](app:/admin/journal), avec un motif. L’annulation est **elle-même une ligne du journal** : on peut la retrouver, et la défaire à son tour.

Mais toutes les actions ne s’annulent pas de la même façon, et certaines pas du tout. Cette page dit lesquelles.

## Pas à pas

1. Dans le [journal d’audit](app:/admin/journal), trouvez la ligne de l’action et cliquez sur « Annuler… ».
2. La fenêtre « Annuler une action » décrit qui a fait quoi et quand. Elle montre un **aperçu exact** : le serveur déroule vraiment l’annulation puis la défait aussitôt, ce qui est annoncé est donc ce qui se passera.
3. Lisez la proposition : « Remettre les valeurs d’avant », ou une contre-opération, avec la liste de ce qui sera remis (« sera retiré » ou « sera recréé » pour les éléments concernés).
4. Écrivez le « Motif (obligatoire) » (3 caractères au moins), par exemple « Erreur de saisie, mauvais foyer… ».
5. « Annuler cette action ». Un message vert confirme (par exemple « 2 élément(s) remis comme avant. »).

Si l’action a été enregistrée en même temps que d’autres, la fenêtre l’annonce (« Enregistré en même temps, et annulé avec : … ») : elles s’annulent ensemble.

## Ce qui s’annule, et comment

| Famille            | Exemples d’actions                                                                                                                                                                                                                                         | Ce que fait l’annulation                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fiches et réglages | Création ou modification d’un adhérent, d’un foyer, d’un produit, d’un fournisseur, d’un réglage, d’un rôle, d’un type d’adhésion, d’un texte de courriel ou de PDF, d’une commande, d’une facture ou de son règlement, d’une écriture comptable brouillon | Les valeurs d’avant sont remises (une création est retirée, une suppression est recréée).                                                             |
| Cagnotte           | Correction de cagnotte ; versement saisi dans la fiche du foyer                                                                                                                                                                                            | Une contre-opération est enregistrée : correction du montant opposé, ou retrait du versement si saisi le jour même. L’historique n’est jamais effacé. |
| Stock              | Perte, correction de stock, lot mis au rebut                                                                                                                                                                                                               | Un mouvement de stock inverse est enregistré (le lot est remis en stock).                                                                             |
| Comptabilité       | Validation d’une écriture                                                                                                                                                                                                                                  | Les écritures validées sont contre-passées (une écriture validée n’est jamais modifiée).                                                              |
| Opérations métier  | Ticket de caisse, clôture ou réouverture de session, réception de marchandises, inventaire validé, clôture ou réouverture d’un exercice                                                                                                                    | L’annulation se fait **depuis l’écran concerné** : la fenêtre l’explique et propose « Ouvrir l’écran concerné ».                                      |

## Ce qui ne s’annule pas

La fenêtre en donne la raison. Les cas principaux :

- **Les faits** : connexion, déconnexion, usurpation, courriel envoyé, export, consultation d’un courriel, lien de mot de passe envoyé. On ne reprend pas ce qui est parti.
- **Les opérations définitives** : annulation de ticket, avoir de caisse (« Une annulation de ticket est définitive »), clôture de période, contrepassation d’écriture, approbation des comptes par l’assemblée générale, annulation d’un avoir fournisseur, annulation d’une facture. On corrige en ressaisissant.
- **Une adhésion payée** : « Une adhésion payée ne s’efface pas : remboursez l’adhérent si besoin et prévenez la trésorerie, qui passera l’écriture. »
- **Un versement fait en caisse** : l’argent est dans le tiroir. Rendez-le à l’adhérent, puis passez une correction de cagnotte avec un motif.
- **Les preuves et données effacées** : un consentement (on enregistre un nouveau choix), une anonymisation (RGPD, définitive), une purge de données, une photo de produit remplacée, une image supprimée, un code caissier effacé.
- **Un badge régénéré** : l’ancien n’est pas conservé.

## Règles et contrôles

| Règle                                                                    | Pourquoi                                                     | Ce que vous verrez                                                                                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Un motif de 3 caractères au moins est obligatoire.                       | Il reste dans le journal, pour comprendre plus tard.         | Le bouton « Annuler cette action » reste bloqué.                                                                                                                 |
| Si un élément a changé depuis, l’annulation est refusée.                 | Elle écraserait le travail d’un autre.                       | « Des éléments ont été modifiés depuis : l’annulation les écraserait. Annulez d’abord l’action la plus récente. » avec « Annuler d’abord celle-ci ».             |
| Une action ne s’annule qu’une fois.                                      | Éviter un double effet.                                      | « Déjà annulée le … par … » ou « Cette action a déjà été annulée par … ».                                                                                        |
| Pas d’annulation avant l’enregistrement détaillé des modifications.      | Sans le « avant », on ne sait pas quoi remettre.             | « Cette action date d’avant l’enregistrement détaillé des modifications : elle ne peut pas être annulée d’ici. »                                                 |
| Les opérations de caisse, de stock ou de cagnotte ne s’effacent pas.     | Ce sont des pièces de l’historique.                          | « Cette action a enregistré des opérations de caisse, de stock ou de cagnotte : elles ne s’effacent pas. Refaites l’opération inverse depuis l’écran concerné. » |
| Rien à remettre si les valeurs sont déjà celles d’avant.                 | Une annulation vide n’a pas de sens.                         | « Il n’y a plus rien à remettre : les valeurs sont déjà celles d’avant. »                                                                                        |
| La base peut refuser l’annulation si elle rend les données incohérentes. | Les contrôles de la base s’appliquent aussi aux annulations. | Un message de refus est affiché dans la fenêtre.                                                                                                                 |

Les éléments qui bloquent l’annulation sont listés avec la raison : « modifié depuis », « supprimé depuis », « existe de nouveau », « valeur non conservée (secret ou fichier) » ou « impossible à retrouver ».

## Si ça ne marche pas

- « Annuler d’abord celle-ci » : annulez l’action plus récente nommée dans la fenêtre, puis la fenêtre vous ramène à l’action de départ (« ← Revenir à l’action de départ »).
- Aucun bouton « Annuler… » : l’action est un fait, ou elle date d’avant l’enregistrement détaillé, ou elle est déjà annulée.
- Pour annuler un ticket : [Annuler ou rembourser un ticket](aide:annuler-ou-rembourser-un-ticket).
- Vous avez annulé par erreur : l’annulation est elle-même annulable depuis sa propre ligne du journal.
