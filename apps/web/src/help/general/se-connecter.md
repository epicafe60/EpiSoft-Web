---
title: Se connecter
module: general
roles: []
routes: [/connexion]
rules: [R-AUTH-01, R-AUTH-03, R-AUTH-07]
related: [mot-de-passe-oublie, bien-demarrer, mentions-legales-et-confidentialite]
updated: 2026-12-12
---

## À quoi ça sert

La page de connexion est la porte d’entrée de l’application. Elle sert à tous : bénévoles, caissiers, adhérents qui veulent voir leur foyer ou commander. Ce que vous voyez ensuite dépend de vos rôles.

## Pas à pas

1. Ouvrez l’adresse de l’application : si vous n’êtes pas connecté, la page « Connexion » s’affiche.
2. Dans « Identifiant ou courriel », tapez votre identifiant (de la forme Prénom_NOM, par exemple) **ou** l’adresse courriel donnée à l’adhésion. Les deux fonctionnent.
3. Dans « Mot de passe », tapez votre mot de passe. L’œil à droite du champ permet de le voir pendant la saisie.
4. Cliquez sur « Se connecter ». Le bouton reste grisé tant que les deux champs ne sont pas remplis.
5. Vous arrivez sur l’accueil, ou directement sur la page que vous aviez demandée avant d’être renvoyé vers la connexion.

Vous n’avez pas encore de mot de passe, ou vous l’avez oublié ? Cliquez sur « Mot de passe oublié ? » : voir [Mot de passe oublié ou à définir](aide:mot-de-passe-oublie).

## Bon à savoir

- Votre connexion dure **8 heures** : passé ce délai, l’application vous renvoie à la page de connexion et vous vous identifiez de nouveau.
- Chaque connexion et chaque déconnexion est notée (date, appareil, adresse réseau) : c’est une mesure de sécurité de l’association.
- Sur un poste partagé, déconnectez-vous en partant.
- Les [mentions légales](app:/mentions-legales) et la [politique de confidentialité](app:/confidentialite) sont accessibles en bas de la page de connexion.

## Règles et contrôles

| Règle                                                                              | Pourquoi                                                                                  | Ce que vous verrez                                                               |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Un mauvais identifiant et un mauvais mot de passe donnent la même réponse.         | Ne pas révéler quels comptes existent.                                                    | « Identifiant ou mot de passe incorrect. » Le champ du mot de passe est vidé.    |
| Un compte désactivé reçoit la même réponse qu’un mauvais mot de passe.             | Même raison.                                                                              | « Identifiant ou mot de passe incorrect. »                                       |
| Après 5 échecs rapprochés sur un même compte, la connexion est bloquée 15 minutes. | Empêcher de deviner un mot de passe. Utiliser l’identifiant ou le courriel compte pareil. | « Trop d’échecs de connexion. Réessayez dans N min. »                            |
| Le mot de passe fait au moins 10 caractères.                                       | Un mot de passe court se devine trop facilement.                                          | Voir [Mot de passe oublié ou à définir](aide:mot-de-passe-oublie).               |
| Trop de tentatives en une minute depuis le même poste sont refusées.               | Limiter les essais automatiques.                                                          | Un message d’erreur du serveur à la place de la connexion ; attendez une minute. |

## Si ça ne marche pas

- **« Identifiant ou mot de passe incorrect. »** : vérifiez les majuscules, le clavier (verrouillage des majuscules) et, avec l’œil, ce que vous avez tapé. Essayez avec votre courriel à la place de l’identifiant. En cas de doute, demandez un nouveau lien avec « Mot de passe oublié ? ».
- **« Trop d’échecs de connexion. Réessayez dans N min. »** : patientez le temps indiqué. Pendant ce délai, même le bon mot de passe est refusé. Si vous n’êtes pas à l’origine de ces essais, prévenez un administrateur.
- **« Connexion impossible. »** : le serveur ne répond pas. Vérifiez votre réseau et recommencez.
- **Le compte est neuf** : l’association vous a donné un identifiant mais pas de mot de passe ? Utilisez « Mot de passe oublié ? » avec cet identifiant : un lien vous est envoyé sur l’adresse courriel de votre fiche. Sans adresse courriel sur la fiche, un responsable des adhérents doit d’abord l’ajouter.
