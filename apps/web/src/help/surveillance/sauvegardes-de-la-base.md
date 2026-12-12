---
title: Sauvegardes de la base
module: admin
roles: [ADMIN, COMPTA]
routes: [/surveillance/sauvegardes]
rules: [R-ADM-04]
related: [a-surveiller-et-alertes, base-de-donnees-et-conservation, seuils-d-alerte]
order: 50
updated: 2026-12-12
---

## À quoi ça sert

L’onglet **Sauvegardes** de la [Surveillance](app:/surveillance/sauvegardes) dit si la base est bien sauvegardée. L’application ne sauvegarde pas elle-même : ce sont des scripts planifiés sur le serveur qui lui **signalent** chaque sauvegarde et chaque test de restauration. Ce qui est affiché est donc ce qui a été signalé.

## Pas à pas

1. Ouvrez [Surveillance › Sauvegardes](app:/surveillance/sauvegardes).
2. Lisez la phrase du haut : « Dernière sauvegarde réussie : … », suivie de « (contrôlée) » ou « (non contrôlée) », et de « copiée hors du serveur » ou « non copiée hors du serveur ».
3. Le tableau donne pour chaque ligne la Date, le Type (« Sauvegarde » ou « Test de restauration »), le Résultat (« Réussi » ou « Échec »), la Taille en Mo et le Détail.
4. Vérifiez qu’un test de restauration a été fait récemment.

## Règles et contrôles

| Règle                                                      | Pourquoi                                                 | Ce que vous verrez                                                                                                                                                              |
| ---------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une alerte quand la dernière sauvegarde est trop ancienne. | Une sauvegarde ancienne ne protège plus.                 | « La dernière sauvegarde date de … h. » dans « À surveiller » ; en erreur au-delà de 48 h. Le délai est un [seuil d’alerte](aide:seuils-d-alerte).                              |
| Aucune sauvegarde signalée.                                | Les scripts ne sont peut-être pas planifiés.             | « Aucune sauvegarde n’a été signalée à l’application. Vérifiez que la sauvegarde automatique est planifiée sur le serveur (voir le guide de maintenance). »                     |
| Un test de restauration est attendu.                       | Une sauvegarde jamais restaurée n’est pas une certitude. | « Aucun test de restauration n’a été signalé. Une sauvegarde qu’on n’a jamais restaurée n’est pas une certitude : lancez le test mensuel décrit dans le guide de maintenance. » |
| Les scripts signalent depuis le serveur seulement.         | Personne d’autre ne doit pouvoir écrire ce compte rendu. | Un compte rendu venu d’ailleurs est refusé.                                                                                                                                     |

## Si ça ne marche pas

Si les lignes manquent ou sont en « Échec », la cause est sur le serveur : voir le guide de maintenance (`docs/maintenance.md`) et la taille de la base dans [Base de données et conservation](aide:base-de-donnees-et-conservation).
