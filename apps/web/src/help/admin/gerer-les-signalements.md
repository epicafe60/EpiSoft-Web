---
title: Gérer les signalements
module: admin
roles: [ADMIN]
routes: [/signalements/gestion]
rules: [R-ADM-05]
related: [signaler-un-probleme, a-surveiller-et-alertes, erreurs-du-serveur]
order: 160
updated: 2026-12-12
---

## À quoi ça sert

Quand un bénévole utilise « Signaler un problème », son signalement (un problème ou une idée) arrive ici. [Gestion des signalements](app:/signalements/gestion) liste tous les signalements ; vous les classez, leur donnez une priorité et répondez. Le bénévole qui signale suit l’avancement dans « Signalements » ([comment signaler](aide:signaler-un-probleme)).

Ne confondez pas : un « signalement » est un message d’un bénévole à l’équipe ; un « ticket » est une vente en caisse.

## Pas à pas

1. Ouvrez [Gestion des signalements](app:/signalements/gestion). Par défaut, « Afficher » vaut « À traiter » (ni terminés, ni refusés, ni doublons) ; choisissez « Terminés » ou « Tous » si besoin.
2. Filtrez par « Type » (« Problème (bug) » ou « Idée (évolution) »), par « Module » et par « Recherche » (titre, texte ou numéro, par exemple « SIG-0012 »).
3. Cliquez sur le titre : la page du signalement montre la description, les « Étapes pour reproduire », et, pour vous, la page où se trouvait la personne au moment du signalement (avec la taille d’écran et le navigateur).
4. Changez l’**État** : « Nouveau », « Accepté », « En cours », « À tester », « Terminé », « Refusé » ou « Doublon ». Changer l’état **prévient l’auteur par courriel**. « Terminé », « Refusé » et « Doublon » ferment le signalement (il n’attend plus personne).
5. Réglez la **Priorité** : « Basse », « Normale » ou « Haute ». (Ces changements sont aussi possibles directement dans la liste.)
6. Répondez dans « Échanges » : tapez « Votre message » (2 000 caractères au plus) puis « Envoyer ». Votre réponse est marquée « (équipe) » et l’auteur est prévenu par courriel.

## Règles et contrôles

| Règle                                                                     | Pourquoi                                                       | Ce que vous verrez                                                                               |
| ------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Seul un administrateur gère les signalements de tous.                     | Ils peuvent contenir des informations personnelles.            | Les autres rôles ne voient que les leurs.                                                        |
| Le bénévole qui répond à un signalement fermé le rouvre.                  | Un « terminé » prématuré ne doit pas étouffer la conversation. | Le signalement repasse à « Nouveau ».                                                            |
| Un signalement jamais regardé est signalé.                                | Une personne attend une réponse.                               | Dans « À surveiller » : « Signalement(s) (problème ou idée) en attente d’une première réponse. » |
| Chaque changement d’état, de priorité et chaque réponse est noté.         | Garder la trace du suivi.                                      | Lignes « feedback.update » et « feedback.comment » du [journal d’audit](app:/admin/journal).     |
| Un signalement dont l’auteur n’existe plus s’affiche « Compte supprimé ». | Le compte a pu être effacé (anonymisation).                    | « Signalé par : Compte supprimé ».                                                               |
| Les signalements clos sont purgés au bout d’un temps réglable.            | Ne pas garder indéfiniment des messages personnels.            | 24 mois d’origine (1 mois au moins) : [Base de données](aide:base-de-donnees-et-conservation).   |

## Si ça ne marche pas

- Un signalement décrit une erreur avec une « Référence » : retrouvez-la dans [Erreurs du serveur](aide:erreurs-du-serveur).
- Un bénévole dit ne pas avoir reçu votre réponse : regardez le [journal des courriels](aide:journal-des-courriels) (l’envoi est-il activé ?).
- Vous voulez une réponse sans prévenir l’auteur : ce n’est pas possible, toute réponse de l’équipe le notifie.
