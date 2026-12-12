---
title: Mot de passe oublié ou à définir
module: general
roles: []
routes: [/mot-de-passe-oublie, /mot-de-passe]
rules: [R-AUTH-01, R-AUTH-02]
related: [se-connecter, bien-demarrer]
updated: 2026-12-12
---

## À quoi ça sert

Vous avez oublié votre mot de passe, ou vous n’en avez pas encore : l’application vous envoie par courriel un lien pour en choisir un nouveau. Personne, pas même un administrateur, ne peut voir votre mot de passe.

## Pas à pas

### Demander le lien

1. Sur la page de [connexion](app:/connexion), cliquez sur « Mot de passe oublié ? ».
2. Dans « Identifiant ou courriel », tapez votre identifiant ou votre adresse courriel.
3. Cliquez sur « Envoyer le lien ».
4. Le message « Si cet identifiant correspond à un compte avec une adresse électronique, un lien valable 1 heure vient d’être envoyé. » s’affiche. Regardez votre boîte courriel, et les courriers indésirables.

### Choisir le nouveau mot de passe

1. Ouvrez le courriel et cliquez sur le lien : la page « Définir votre mot de passe » s’ouvre.
2. Tapez le « Nouveau mot de passe » (au moins 10 caractères : une phrase facile à retenir convient très bien), puis recopiez-le dans « Confirmation ».
3. Cliquez sur « Enregistrer ». Le message « Votre mot de passe est enregistré. Vous pouvez vous connecter. » s’affiche, avec le lien « Retour à la connexion ».

## Règles et contrôles

| Règle                                                  | Pourquoi                                                               | Ce que vous verrez                                                                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| La réponse est la même que le compte existe ou non.    | Ne pas révéler qui est inscrit.                                        | « Si cet identifiant correspond à un compte avec une adresse électronique, un lien valable 1 heure vient d’être envoyé. » |
| Le lien est valable 1 heure et ne sert qu’une fois.    | Un lien oublié dans une boîte ne doit pas rester utilisable.           | « Ce lien n’est plus valide. Demandez-en un nouveau. »                                                                    |
| Seul le dernier lien demandé fonctionne.               | Un ancien lien qui aurait circulé ne doit pas changer le mot de passe. | « Ce lien n’est plus valide. Demandez-en un nouveau. »                                                                    |
| Le mot de passe fait au moins 10 caractères.           | Résister aux essais au hasard.                                         | « Au moins 10 caractères. » sous le champ, et le bouton « Enregistrer » reste grisé.                                      |
| La confirmation doit être identique.                   | Éviter une faute de frappe qui vous enfermerait dehors.                | « Les deux saisies sont différentes. »                                                                                    |
| Un nouveau mot de passe déconnecte tous vos appareils. | Si quelqu’un d’autre était connecté, il ne l’est plus.                 | Vous devez vous reconnecter partout avec le nouveau mot de passe.                                                         |
| Le lien doit être complet.                             | Sans son jeton, il ne permet rien.                                     | « Ce lien est incomplet. Ouvrez le lien reçu par courriel, ou demandez-en un nouveau. » et « Demander un nouveau lien ».  |

## Si ça ne marche pas

- **Le courriel n’arrive pas** : regardez les indésirables, attendez quelques minutes, puis vérifiez l’orthographe de l’identifiant. L’application ne dit jamais si le compte existe : si votre fiche n’a pas d’adresse courriel, ou si le compte est désactivé, aucun courriel n’est envoyé. Un responsable des adhérents peut corriger l’adresse sur votre fiche.
- **« Ce lien n’est plus valide. Demandez-en un nouveau. »** : le lien a plus d’une heure, a déjà servi, ou un lien plus récent a été demandé depuis. Refaites la demande et utilisez le dernier courriel reçu.
- **« Envoi impossible. » ou « Enregistrement impossible. »** : le serveur n’a pas répondu ; recommencez dans un instant.
- Trop de demandes en une minute sont refusées : attendez un peu avant de recommencer.
