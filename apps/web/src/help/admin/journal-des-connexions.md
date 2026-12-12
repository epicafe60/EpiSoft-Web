---
title: Le journal des connexions
module: admin
roles: [ADMIN]
routes: [/admin/connexions]
rules: [R-AUTH-07, R-SES-07]
related:
  [utilisateurs-et-roles, journal-d-audit, a-surveiller-et-alertes, base-de-donnees-et-conservation]
order: 120
updated: 2026-12-12
---

## À quoi ça sert

Le [journal des connexions](app:/admin/connexions) liste chaque connexion à l’application, réussie ou refusée : qui, quand, depuis quelle adresse et quel appareil. Il sert à repérer une tentative d’intrusion (beaucoup d’échecs sur un compte) ou à vérifier qu’un bénévole s’est bien connecté.

## Pas à pas

1. Ouvrez [Connexions](app:/admin/connexions). Les 200 connexions les plus récentes s’affichent.
2. Lisez les colonnes : « Date », « Utilisateur », « Résultat » (« Réussie » ou « Échec »), « Déconnexion » (quand la personne s’est déconnectée), « Adresse IP » et « Appareil » (survolez pour le détail).
3. Cliquez sur l’en-tête d’une colonne pour trier.

Pour une tentative qui a échoué, « Utilisateur » affiche l’identifiant saisi (même s’il n’existe pas).

## Règles et contrôles

| Règle                                                                         | Pourquoi                                                  | Ce que vous verrez                                                                                                                                                             |
| ----------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Les connexions refusées sont aussi notées.                                    | Repérer une personne qui essaie des mots de passe.        | Une ligne « Échec » en rouge.                                                                                                                                                  |
| Des codes caissier faux répétés sont signalés aux responsables.               | Le code est à 4 chiffres : on peut chercher à le deviner. | « À surveiller » : « Code(s) caissier faux ces dernières 24 h : quelqu’un cherche peut-être à le deviner. » (à partir de 15 essais faux en 24 h) avec un lien vers cette page. |
| Le journal est conservé un temps limité (12 mois d’origine, 1 mois au moins). | Les traces de connexion sont des données personnelles.    | Les lignes anciennes disparaissent à la purge ([Base de données](aide:base-de-donnees-et-conservation)).                                                                       |
| Seul un administrateur voit ce journal.                                       | Il contient des adresses IP.                              | Les autres rôles sont renvoyés à l’accueil.                                                                                                                                    |

## Si ça ne marche pas

- Un bénévole dit ne plus pouvoir se connecter : cherchez-le dans le journal. Beaucoup d’« Échec » : envoyez-lui un lien de mot de passe depuis [Utilisateurs et rôles](aide:utilisateurs-et-roles).
- Une connexion inconnue (adresse ou appareil surprenant) : changez le mot de passe de la personne (lien de mot de passe), et regardez ses actions dans le [journal d’audit](aide:journal-d-audit) filtré sur elle.
- L’alerte sur les codes caissier : prévenez les caissiers, et effacez le code d’un bénévole si vous pensez qu’il a été deviné (« Effacer le code caissier », [détails](aide:utilisateurs-et-roles)) : il en choisira un autre à la caisse.
