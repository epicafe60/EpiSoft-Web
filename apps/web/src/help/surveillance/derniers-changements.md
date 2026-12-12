---
title: Derniers changements
module: admin
roles: [ADMIN, COMPTA]
routes: [/surveillance/activite]
related: [journal-d-audit, annuler-une-action, a-surveiller-et-alertes]
order: 60
updated: 2026-12-12
---

## À quoi ça sert

L’onglet **Derniers changements** de la [Surveillance](app:/surveillance/activite) dit qui a fait quoi dans l’application, les plus récents d’abord (les 100 derniers). Il se rafraîchit chaque minute. Chaque ligne donne la date, la personne en gras, puis une phrase. Le détail avant/après est dans le [journal d’audit](aide:journal-d-audit).

## Pas à pas

1. Ouvrez [Surveillance › Derniers changements](app:/surveillance/activite).
2. Lisez la liste. « (pour Nom) » signale une action faite en se mettant à la place d’une personne ; « · poste de Nom » signale une opération de caisse envoyée par la session de cette personne.
3. Pour le détail ou pour annuler, passez au [journal d’audit](aide:journal-d-audit) (Administration).

## Règles et contrôles

| Règle                      | Pourquoi                | Ce que vous verrez               |
| -------------------------- | ----------------------- | -------------------------------- |
| Tout changement est tracé. | Savoir qui a fait quoi. | Une phrase par action.           |
| Aucune modification.       | Rassurer.               | « Rien n’a encore été modifié. » |

## Si ça ne marche pas

Une action manque : voir « Modifications non attribuées » dans le [journal d’audit](aide:journal-d-audit).
