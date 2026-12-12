---
title: La caisse hors ligne et l’envoi des ventes
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-OFF-03, R-OFF-04, R-OFF-05, R-OFF-06, R-OFF-07]
related: [que-faire-si-a-la-caisse, cloturer-la-caisse, changer-de-caissier]
updated: 2026-12-12
---

## À quoi ça sert

Une coupure de réseau ne doit pas arrêter une permanence. La caisse garde chaque opération sur le poste, **avant** de la montrer comme validée, puis l’envoie au serveur dans l’ordre dès que le réseau revient.

## Ce que montre le bandeau du haut

- « En ligne » ou « Hors ligne ».
- « Tout est envoyé » ou « N en attente d’envoi ».
- « synchro » suivie de la date de la dernière mise à jour des produits, des adhérents et des soldes.
- « N refusé(s) : voir » si le serveur a refusé des opérations.

## Ce qui marche sans réseau

Vendre, encaisser, mettre en attente, recharger une cagnotte, établir un avoir, annuler un ticket de la session, imprimer un duplicata, ouvrir la caisse.

## Ce qui demande le réseau

| Action                                                                        | Pourquoi                                                           |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| La toute première ouverture d’un navigateur comme poste de caisse.            | Le serveur doit enregistrer le poste.                              |
| La clôture.                                                                   | Les totaux sont calculés par le serveur, et tout doit être envoyé. |
| Les précommandes.                                                             | La liste vient du serveur.                                         |
| La vérification du code caissier, et le retour à son compte par mot de passe. | Le code n’est connu que du serveur.                                |

## À savoir

- **Le solde de cagnotte affiché est une estimation** : solde du serveur à la dernière synchro, moins ce que ce poste a dépensé depuis. Deux postes hors ligne ne se voient pas.
- **Ne fermez pas la page et ne videz pas les données du navigateur** tant que des opérations sont « en attente d’envoi » : elles ne sont que sur ce poste. Elles survivent à la fermeture du navigateur.
- Si l’envoi échoue, le poste réessaie tout seul, en espaçant les essais (de 2 secondes à 2 minutes).
- Le serveur peut **refuser** un ticket (produit supprimé entre-temps, cagnotte incohérente…). Le stock et la cagnotte ne bougent pas, les responsables sont prévenus, et vous pouvez le ressaisir : voir [Que faire si… à la caisse](aide:que-faire-si-a-la-caisse).
- Un ticket vendu sur un poste dont l’horloge est très fausse est enregistré mais signalé aux responsables.
