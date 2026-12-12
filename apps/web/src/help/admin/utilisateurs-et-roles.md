---
title: Utilisateurs et rôles
module: admin
roles: [ADMIN]
routes: [/admin/utilisateurs]
rules: [R-AUTH-05, R-AUTH-06, R-SES-07, R-ADM-05]
related: [qui-peut-faire-quoi, journal-d-audit, journal-des-connexions, reglages-de-la-caisse]
order: 70
updated: 2026-12-12
---

## À quoi ça sert

Un bénévole est d’abord un **membre** de l’épicerie. Ce qu’il peut ouvrir dépend de ses **rôles** : un rôle ouvre un module. Ici, vous donnez ou retirez des rôles, vous envoyez un lien pour (re)définir un mot de passe, vous effacez un code caissier oublié, et vous pouvez « usurper » un utilisateur pour voir ce qu’il voit.

La liste complète de ce que chaque rôle permet est dans [Qui peut faire quoi](aide:qui-peut-faire-quoi).

## Donner ou retirer des rôles

1. Ouvrez [Utilisateurs et rôles](app:/admin/utilisateurs). La liste montre par défaut les membres qui ont un rôle ; décochez « Seulement les membres ayant un rôle » pour voir tout le monde.
2. Cherchez la personne (« Nom, prénom, identifiant, n°… »). La liste affiche au plus 200 membres : précisez la recherche si besoin.
3. Cliquez sur « Modifier » sur sa ligne, cochez les rôles voulus (Caisse, Commandes en ligne, Gestion des commandes, Adhérents, Produits, Approvisionnements, Comptabilité, Statistiques, Administration).
4. « Enregistrer les rôles » (ou « Annuler » pour laisser comme avant).

Le changement est immédiat côté serveur ; la personne voit les nouveaux modules à sa prochaine page. Il est noté dans le [journal d’audit](aide:journal-d-audit) et peut être annulé. Donner le rôle « Caisse » à quelqu’un le fait apparaître parmi les caissiers : sa fiche est renvoyée aux postes de caisse.

## Envoyer un lien de mot de passe

Le bouton « Lien mot de passe » envoie par courriel un lien pour définir le mot de passe. Il est grisé si le membre n’a pas d’identifiant de connexion. Le bouton devient « Lien envoyé » ; en cas d’échec il affiche « Échec » (survolez-le pour lire la raison). Un badge « mot de passe à définir » signale les comptes qui n’ont encore jamais eu de mot de passe.

## Effacer un code caissier

Pour un membre ayant le rôle Caisse, le badge indique « code caissier choisi » ou « sans code caissier ». « Effacer le code caissier » (visible seulement s’il y a un code) supprime le code oublié : le bénévole en choisira un autre à la caisse. L’ancien code n’est pas conservé et l’effacement ne s’annule pas. Voir [Réglages de la caisse](aide:reglages-de-la-caisse).

## Usurper un utilisateur

Dans le menu, « Usurper un utilisateur » ouvre une fenêtre : « Vous aurez ses droits et ses écrans. Vos actions sont journalisées à votre nom. » Cherchez la personne (« Nom, prénom ou identifiant »), puis « Usurper ».

Tant que vous agissez comme elle, un bandeau jaune reste affiché : « Vous agissez en tant que … Vos actions sont journalisées à votre nom. » « Revenir à mon compte » (dans le bandeau, ou « Usurpation en cours » dans le menu) vous ramène à votre compte.

Dans le journal d’audit, ces actions portent votre nom, avec la mention « en tant que » la personne.

## Règles et contrôles

| Règle                                                                                        | Pourquoi                                                                                             | Ce que vous verrez                                                                                |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Il doit toujours rester un administrateur.                                                   | Sinon plus personne ne pourrait gérer l’application.                                                 | « Il doit rester au moins un administrateur. »                                                    |
| Les droits sont vérifiés côté serveur sur chaque action.                                     | Masquer un menu ne suffit pas à protéger une donnée.                                                 | Une personne sans le rôle est renvoyée à l’accueil ou reçoit un refus.                            |
| Seuls les membres ayant un compte actif (identifiant, statut nouveau ou actif) s’usurpent.   | On ne se glisse pas dans un compte inutilisable.                                                     | « Ce membre n’a pas de compte actif. » ; la liste de la fenêtre ne propose qu’eux.                |
| Un administrateur ne peut pas être usurpé.                                                   | Éviter une prise de pouvoir détournée.                                                               | « Un administrateur ne peut pas être usurpé. »                                                    |
| Une seule usurpation à la fois ; pas sur soi-même.                                           | Garder une trace claire de qui fait quoi.                                                            | « Arrêtez d’abord l’usurpation en cours. » ; « C’est déjà votre compte. »                         |
| Pas de lien de mot de passe sans courriel ni identifiant.                                    | Le lien part par courriel et ouvre un compte identifié.                                              | « Ce membre n’a pas d’adresse électronique. » ; « Ce membre n’a pas d’identifiant de connexion. » |
| Changer le courriel ou l’identifiant d’un compte de l’équipe est réservé à l’administrateur. | Le courriel reçoit le lien « mot de passe oublié » : le changer donne le compte à quelqu’un d’autre. | L’import ou la fiche refuse le changement.                                                        |

## Si ça ne marche pas

- Un bénévole ne voit pas un module : il lui manque le rôle. Vérifiez dans la liste, puis demandez-lui de recharger la page.
- Un bénévole ne reçoit pas le lien : vérifiez son adresse sur sa fiche, puis le [journal des courriels](aide:journal-des-courriels) ; l’envoi des courriels est-il activé ? ([Courriels automatiques](aide:rappels-et-envoi-des-courriels)).
- Vous avez retiré un rôle par erreur : remettez-le avec « Modifier », ou annulez l’action dans le [journal d’audit](app:/admin/journal).
- Vous voulez savoir qui s’est connecté ou a échoué : [Journal des connexions](aide:journal-des-connexions).
