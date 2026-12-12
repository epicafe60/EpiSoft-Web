---
title: Qui peut faire quoi
module: admin
roles: [ADMIN, COMPTA]
rules: [R-AUTH-05, R-AUTH-06]
related: [utilisateurs-et-roles, premier-jour-de-responsable, que-faire-si-pour-les-responsables]
order: 170
updated: 2026-12-12
---

## À quoi ça sert

Chaque bénévole a un ou plusieurs **rôles**, et chaque rôle ouvre un module. Cette page est la référence : elle dit quel rôle ouvre quel écran, et ce qui est réservé aux responsables. Les droits sont vérifiés **par le serveur** à chaque action : cacher un menu n’est qu’un confort, pas une protection.

Le rôle **Administration** ouvre tout, sans qu’on ait à lui donner les autres. Les rôles se donnent dans [Utilisateurs et rôles](aide:utilisateurs-et-roles).

## Les neuf rôles

| Rôle                  | Ce qu’il ouvre                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------- |
| Caisse                | La caisse, les opérations du jour, la clôture                                                            |
| Commandes en ligne    | Les précommandes (côté client). Ce rôle seul ne donne accès aux données de personne d’autre.             |
| Gestion des commandes | La gestion des précommandes                                                                              |
| Adhérents             | Les membres, les foyers, les cagnottes et les paiements ; l’import des membres                           |
| Produits              | Le catalogue, les prix, les étiquettes, les rayons, les avis ; l’import des produits                     |
| Approvisionnements    | Fournisseurs, commandes, réceptions, factures, avoirs, stock, inventaires ; la consultation du catalogue |
| Comptabilité          | La comptabilité, la banque, les éditions, la clôture ; la Surveillance                                   |
| Statistiques          | Les statistiques, leurs exports et rapports enregistrés                                                  |
| Administration        | Tout ce qui précède, plus l’Administration, les signalements et les erreurs du serveur                   |

## Qui ouvre quel écran

| Écran                                                              | Rôles qui l’ouvrent                                            |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| Caisse                                                             | Caisse                                                         |
| Membres, Foyers                                                    | Adhérents                                                      |
| Produits (consulter la liste)                                      | Produits, Approvisionnements                                   |
| Produits : créer, étiquettes, prix en masse, rayons, avis          | Produits                                                       |
| Approvisionnements                                                 | Approvisionnements                                             |
| Précommandes                                                       | Commandes en ligne, Gestion des commandes                      |
| Comptabilité                                                       | Comptabilité                                                   |
| [Statistiques](app:/stats)                                         | Statistiques                                                   |
| [Imports](app:/imports)                                            | Produits (imports de produits), Adhérents (imports de membres) |
| [Surveillance](app:/surveillance)                                  | Administration, Comptabilité                                   |
| Surveillance › Erreurs du serveur                                  | Administration                                                 |
| [Administration](app:/admin/parametres) (tous les onglets)         | Administration                                                 |
| [Gestion des signalements](app:/signalements/gestion)              | Administration                                                 |
| Aide, Signalements (les siens), Signaler un problème, Mot de passe | Toute personne connectée                                       |

Le bloc « À surveiller » de l’accueil et son courriel du matin sont pour l’Administration et la Comptabilité. Les chiffres de l’accueil dépendent aussi du rôle : chiffre d’affaires, paiements et meilleures ventes (Statistiques, Caisse) ; produits sous le stock minimum (Statistiques, Produits, Approvisionnements) ; factures à payer (Statistiques, Approvisionnements, Comptabilité) ; adhésions qui se terminent (Statistiques, Adhérents).

## Ce qui est réservé à l’Administration

- Modifier les paramètres, les seuils, les types d’adhésion, les textes de courriels et de PDF.
- Donner ou retirer des rôles, envoyer un lien de mot de passe, effacer un code caissier, usurper un utilisateur.
- Consulter le journal d’audit et le journal des connexions, et **annuler une action**.
- Clôturer sans comptage une session de caisse oubliée.
- Purger, anonymiser, exporter toute la base, lire le registre RGPD.
- Consulter les erreurs du serveur et gérer les signalements.

La Comptabilité peut, côté serveur, rouvrir une session de caisse (tant que son écriture n’est pas validée) et régulariser une clôture, changer le régime de TVA, lire les contrôles de cohérence et la Surveillance. Les écrans de ces actions sont dans l’Administration : sans le rôle Administration, la Comptabilité y accède par les liens de « À surveiller » seulement si elle a aussi ce rôle ; sinon, ces actions se demandent à un administrateur.

## Règles et contrôles

| Règle                                                                                          | Pourquoi                                            | Ce que vous verrez                             |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| Un écran sans le bon rôle renvoie à l’accueil.                                                 | Ne pas montrer ce qu’on ne peut pas utiliser.       | Retour à l’accueil.                            |
| Le serveur refuse une action sans le bon rôle, même si l’écran était ouvert.                   | Un menu masqué ne protège pas.                      | Un message de refus.                           |
| Il reste toujours au moins un administrateur.                                                  | Sinon personne ne gérerait plus l’application.      | « Il doit rester au moins un administrateur. » |
| Le courriel et l’identifiant d’un compte de l’équipe ne se changent que par un administrateur. | Le courriel reçoit le lien « mot de passe oublié ». | L’import et les fiches refusent le changement. |
| Un administrateur ne peut pas être usurpé.                                                     | Éviter qu’on emprunte son pouvoir.                  | « Un administrateur ne peut pas être usurpé. » |

## Si ça ne marche pas

- Un bénévole ne trouve pas un écran : il lui manque probablement le rôle (voir les tableaux ci-dessus), à lui donner dans [Utilisateurs et rôles](app:/admin/utilisateurs).
- Vous êtes responsable de la comptabilité et n’arrivez pas à une page d’Administration : demandez à un administrateur, ou qu’il vous donne le rôle Administration.
