---
title: Journal des courriels
module: admin
roles: [ADMIN, COMPTA]
routes: [/surveillance/courriels]
rules: [R-ADM-08]
related: [a-surveiller-et-alertes, rappels-et-envoi-des-courriels, modifier-les-courriels]
order: 40
updated: 2026-12-12
---

## À quoi ça sert

Tout courriel écrit par l’application figure dans [Surveillance › Courriels](app:/surveillance/courriels), qu’il soit parti ou non. Chaque courriel a un état : **Envoyés**, **En attente** ou **Non envoyés**. Le tableau montre la Date, le Destinataire, l’Objet, l’État, et la pièce jointe s’il y en a une.

## Pas à pas

1. Ouvrez l’onglet **Courriels** de la [Surveillance](app:/surveillance/courriels).
2. Filtrez avec les boutons **Tous**, **Envoyés**, **En attente**, **Non envoyés** (le nombre est indiqué entre parenthèses).
3. Cliquez sur l’objet d’un courriel pour ouvrir son **aperçu** : expéditeur, destinataire, objet, message et pièces jointes.
4. Pour un courriel non envoyé, lisez la raison sous l’état, corrigez la cause, puis cliquez sur **Renvoyer**.
5. Cliquez sur **Afficher plus** pour voir la suite (50 par 50).

## Règles et contrôles

| Règle                                                                  | Pourquoi                                        | Ce que vous verrez                                                                                                                 |
| ---------------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Quand l’envoi est désactivé, les courriels sont gardés « Non envoyé ». | Ne rien perdre, ne rien envoyer.                | « L’envoi des courriels est désactivé dans l’administration : ils sont enregistrés ici comme « Non envoyé » et ne partiront pas. » |
| Seul un courriel « Non envoyé » peut être renvoyé.                     | Un courriel parti ne doit pas partir deux fois. | Le bouton **Renvoyer** n’apparaît que pour eux ; sinon « Courriel introuvable ou déjà reparti. »                                   |
| Consulter un aperçu est enregistré dans le journal d’audit.            | Le texte peut être personnel.                   | Une ligne de journal pour chaque aperçu ouvert.                                                                                    |
| L’expéditeur affiché est celui du serveur aujourd’hui.                 | L’ancien courriel est montré tel qu’écrit.      | Une note en bas de l’aperçu.                                                                                                       |
| Aucun courriel.                                                        | Rassurer.                                       | « Aucun courriel enregistré. » ou « Aucun courriel dans cet état. »                                                                |

## Si ça ne marche pas

- Beaucoup de courriels en attente : le serveur de messagerie ne répond pas ; regardez « Courriel(s) en attente depuis plus d’une heure » dans [À surveiller](aide:a-surveiller-et-alertes).
- L’envoi est désactivé : activez-le dans [Rappels et envoi des courriels](aide:rappels-et-envoi-des-courriels).
- Pour changer le texte des courriels, voir [Modifier les courriels](aide:modifier-les-courriels).
