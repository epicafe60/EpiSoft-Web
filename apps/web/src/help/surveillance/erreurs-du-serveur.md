---
title: Erreurs du serveur
module: admin
roles: [ADMIN]
routes: [/surveillance/erreurs]
related: [a-surveiller-et-alertes, signaler-un-probleme, gerer-les-signalements]
order: 30
updated: 2026-12-12
---

## À quoi ça sert

Quand un écran affiche « Référence ABC123 », cette référence retrouve l’erreur dans l’onglet **Erreurs du serveur** de la [Surveillance](app:/surveillance/erreurs). Cet onglet n’existe que pour l’Administration.

Les lignes « Saisie refusée » disent quel formulaire a été refusé et pour quels champs (jamais leurs valeurs).

## Pas à pas

1. Ouvrez [Surveillance](app:/surveillance) puis l’onglet **Erreurs du serveur**.
2. Cherchez la référence donnée par la personne dans la colonne **Référence**. Les colonnes sont : Page, Message, Fois (combien de fois), Référence.
3. Quand l’erreur est traitée, cliquez sur **Classer**. La ligne passe en gris avec le badge « Classée ». Si l’erreur revient, elle réapparaît.

## Règles et contrôles

| Règle                                                         | Pourquoi                                        | Ce que vous verrez                                           |
| ------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------ |
| Réservé à l’Administration.                                   | Les messages techniques peuvent être sensibles. | L’onglet n’apparaît pas pour les autres.                     |
| Les erreurs des 7 derniers jours alimentent « À surveiller ». | Les voir sans ouvrir l’écran.                   | « Erreur(s) inattendue(s) du serveur ces 7 derniers jours. » |
| Les refus de saisie ne comptent pas comme des pannes.         | Un champ mal rempli n’est pas une panne.        | Ils figurent dans la liste, sans alerte.                     |
| Aucune erreur.                                                | Rassurer.                                       | « Aucune erreur enregistrée. »                               |

## Si ça ne marche pas

Une erreur qui revient sans cesse : notez sa référence et la page, puis transmettez-la à la personne qui développe l’application. Pour recueillir ce que vit l’équipe, voir [Gérer les signalements](aide:gerer-les-signalements).
