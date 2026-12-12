---
title: À surveiller et alertes
module: admin
roles: [ADMIN, COMPTA]
rules: [R-ADM-04]
related:
  [
    tickets-a-verifier,
    erreurs-du-serveur,
    journal-des-courriels,
    sauvegardes-de-la-base,
    seuils-d-alerte,
    derniers-changements,
  ]
order: 10
updated: 2026-12-12
---

## À quoi ça sert

Le bloc **À surveiller** de l’accueil rassemble en une liste tout ce qui mérite un coup d’œil. S’il n’y a rien, vous lisez « Rien à signaler : les contrôles sont au vert. » Il est visible par l’Administration et la Comptabilité. Chaque ligne est un lien : un clic ouvre l’écran où régler le point. Le bloc se rafraîchit toutes les 5 minutes.

Les lignes en erreur (rouge) passent avant les avertissements (orange). Chaque ligne commence par un nombre (combien de cas).

## Pas à pas

1. Ouvrez l’[accueil](app:/). Lisez le bloc « À surveiller ».
2. Cliquez sur une ligne : vous arrivez sur l’écran concerné (voir le tableau ci-dessous).
3. Réglez le point, ou classez-le s’il est réglé. La ligne disparaît au prochain rafraîchissement.
4. Pour recevoir la liste sans ouvrir l’application, laissez les courriels activés : un **résumé** part chaque jour à l’Administration et à la Comptabilité, à partir de 7 h, **seulement s’il y a quelque chose à signaler**.

## Ce que chaque ligne veut dire

| Ligne (nombre au début)                                                                                                    | Niveau                                                                           | Où ça mène                                                              |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Contrôle(s) de cohérence en échec : un calcul de l’application est faux.                                                   | Erreur                                                                           | [Contrôles de cohérence](aide:controles-de-coherence)                   |
| Point(s) à revoir dans les contrôles de cohérence.                                                                         | Avertissement                                                                    | [Contrôles de cohérence](aide:controles-de-coherence)                   |
| Ticket(s) de caisse refusé(s) par le serveur : à ressaisir ou à classer.                                                   | Erreur                                                                           | [Tickets à vérifier](aide:tickets-a-verifier)                           |
| Ticket(s) vendu(s) en dehors des règles de la boutique (remise, virement, prix, adhérent…) : à vérifier.                   | Erreur                                                                           | [Tickets à vérifier](aide:tickets-a-verifier)                           |
| Ticket(s) enregistré(s) avec un avertissement (prix inhabituel, stock négatif…).                                           | Avertissement                                                                    | [Tickets à vérifier](aide:tickets-a-verifier)                           |
| Courriel(s) non envoyé(s) ces 7 derniers jours.                                                                            | Avertissement                                                                    | [Journal des courriels](aide:journal-des-courriels)                     |
| Courriel(s) en attente depuis plus d’une heure (le serveur de messagerie répond-il ?).                                     | Avertissement                                                                    | [Journal des courriels](aide:journal-des-courriels)                     |
| Session(s) de caisse ouverte(s) depuis plus d’une journée : à clôturer.                                                    | Avertissement                                                                    | [Postes et sessions de caisse](aide:postes-et-sessions-de-caisse)       |
| Produit(s) avec un stock négatif : une réception ou un inventaire manque.                                                  | Avertissement                                                                    | Catalogue                                                               |
| Foyer(s) avec une cagnotte négative.                                                                                       | Avertissement                                                                    | Membres                                                                 |
| Écriture(s) comptable(s) en brouillon depuis plus d’une semaine.                                                           | Avertissement                                                                    | Comptabilité, écritures                                                 |
| Ligne(s) bancaire(s) à rapprocher depuis plus d’un mois.                                                                   | Avertissement                                                                    | Comptabilité, banque                                                    |
| Produit(s) alimentaire(s) sans décision sur les allergènes ou sans ingrédients : non proposés en ligne, étiquette refusée. | Erreur (seulement si l’information alimentaire est demandée dans les paramètres) | Catalogue                                                               |
| Produit(s) « bio » dont le fournisseur n’a pas de certificat bio valide : la mention bio ne doit plus être employée.       | Erreur                                                                           | Fournisseurs                                                            |
| Certificat(s) bio de fournisseur qui expirent dans moins de 30 jours.                                                      | Avertissement                                                                    | Fournisseurs                                                            |
| Produit(s) « local » sans justification (producteur, distance).                                                            | Avertissement                                                                    | Catalogue                                                               |
| Mentions légales incomplètes : il manque …                                                                                 | Avertissement                                                                    | [Mentions légales et identité](aide:mentions-legales-et-identite)       |
| Erreur(s) inattendue(s) du serveur ces 7 derniers jours.                                                                   | Erreur                                                                           | [Erreurs du serveur](aide:erreurs-du-serveur)                           |
| Signalement(s) (problème ou idée) en attente d’une première réponse.                                                       | Avertissement                                                                    | [Gérer les signalements](aide:gerer-les-signalements)                   |
| Code(s) caissier faux ces dernières 24 h : quelqu’un cherche peut-être à le deviner.                                       | Avertissement (à partir de 15 codes faux)                                        | [Journal des connexions](aide:journal-des-connexions)                   |
| La dernière sauvegarde date de … h. (ou : Aucune sauvegarde n’a été signalée à l’application.)                             | Avertissement, erreur au-delà de 48 h                                            | [Sauvegardes de la base](aide:sauvegardes-de-la-base)                   |
| La base de données pèse … (seuil : …) : voir la conservation des données.                                                  | Avertissement (si un seuil est réglé)                                            | [Base de données et conservation](aide:base-de-donnees-et-conservation) |
| Il ne reste que … % d’espace libre sur le disque du serveur (…).                                                           | Avertissement, erreur sous la moitié du seuil (si un seuil est réglé)            | [Base de données et conservation](aide:base-de-donnees-et-conservation) |

Les courriels qui n’ont pas été envoyés **parce que l’envoi est désactivé** ne sont pas comptés dans « Courriel(s) non envoyé(s) ».

## Les caisses silencieuses

Il n’y a pas d’alerte envoyée par le serveur quand une caisse ne donne plus signe de vie. Les signes se voient à deux endroits :

- sur la caisse elle-même, des bandeaux s’affichent : « La caisse est hors ligne depuis un moment : les ventes sont gardées, mais vérifiez le réseau. », « Les prix et les soldes de la caisse n’ont pas été rafraîchis depuis longtemps. », « Des tickets attendent d’être envoyés depuis plus de quelques minutes. », « La session de caisse est ouverte depuis plus d’une journée : pensez à la clôturer. » (voir [Caisse hors ligne](aide:caisse-hors-ligne)) ;
- à la clôture, l’écran dit « Sans nouvelles depuis plus de N minutes » suivi des postes concernés (voir [Clôturer la caisse](aide:cloturer-la-caisse)).

Les délais (minutes hors ligne, âge des prix, tickets en attente, durée d’une session, minutes sans nouvelles) sont des [seuils d’alerte](aide:seuils-d-alerte) réglables.

## Règles et contrôles

| Règle                                                            | Pourquoi                                | Ce que vous verrez                                                                                                   |
| ---------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Le bloc n’est montré qu’à l’Administration et à la Comptabilité. | Ce sont elles qui peuvent agir.         | Rien pour les autres rôles.                                                                                          |
| Le résumé quotidien part une fois par jour, à partir de 7 h.     | Ne pas inonder les boîtes de courriels. | Un courriel « Points à surveiller » dans la boîte, et une notification.                                              |
| Une ligne sans cas n’apparaît pas.                               | Garder la liste courte.                 | « Rien à signaler : les contrôles sont au vert. »                                                                    |
| La Comptabilité n’ouvre pas les écrans d’Administration.         | Ils sont réservés à l’Administration.   | Retour à l’accueil quand elle clique sur une ligne qui y mène. Voir [Qui peut faire quoi](aide:qui-peut-faire-quoi). |

## Si ça ne marche pas

- Le bloc n’apparaît pas : vous n’avez ni le rôle Administration ni le rôle Comptabilité.
- Vous ne recevez pas le résumé : vérifiez que l’envoi des courriels est activé ([Rappels et envoi des courriels](aide:rappels-et-envoi-des-courriels)) et regardez le [Journal des courriels](aide:journal-des-courriels).
- Une ligne ne disparaît pas : le point n’est pas réglé, ou il faut le classer (boutons « Classer » ou « Vu » dans la Surveillance).
