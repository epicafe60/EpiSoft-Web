---
title: Le journal d’audit
module: admin
roles: [ADMIN]
routes: [/admin/journal]
rules: [R-ADM-02, R-ADM-05, R-ADM-07, R-SES-07]
related: [annuler-une-action, journal-des-connexions, derniers-changements, controles-de-coherence]
order: 100
updated: 2026-12-12
---

## À quoi ça sert

Le [journal d’audit](app:/admin/journal) répond à « qui a fait quoi, quand ? ». Chaque action de l’application (une vente, un réglage, un changement de rôle, un export, une connexion…) y écrit une ligne, **dans la même opération que la modification** : s’il n’y a pas de ligne, c’est que rien n’a été fait. La base elle-même enregistre aussi, ligne par ligne, ce qui a changé (« avant » et « après »), même si la modification vient de l’extérieur de l’application. Regarder simplement un écran n’est pas noté.

Le journal ne s’efface pas à la main : seule la politique de conservation le purge, après plusieurs années ([Base de données](aide:base-de-donnees-et-conservation)).

## Pas à pas

1. Ouvrez [Journal d’audit](app:/admin/journal) : les 50 actions les plus récentes s’affichent. « Afficher plus » charge la suite.
2. Filtrez si besoin :
   - « Objet » : le type de donnée touchée (exemples : member, setting) ;
   - « Du » et « Au » : la période ;
   - depuis la fiche d’un membre, le lien vers le journal le limite à une personne (« Journal limité à une personne. » avec « Tout afficher »).
3. Lisez chaque ligne : la date, l’**auteur**, l’action (une phrase, et dessous son code), l’objet, puis le **changement** (les valeurs avant et après).
4. « Données modifiées » ouvre la liste des lignes de la base que l’action a touchées, telles qu’enregistrées ; « Masquer les données modifiées » la referme.
5. « Annuler… » propose d’annuler l’action : voir [Annuler une action](aide:annuler-une-action).

Un bouton « Exporter en Excel » au-dessus du tableau télécharge ce qui est affiché ([détails](aide:exporter-en-excel)).

## Lire l’auteur d’une ligne

| Ce que vous lisez                                      | Ce que ça veut dire                                                                                 |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Un nom                                                 | La personne connectée qui a fait l’action.                                                          |
| « système »                                            | L’application elle-même (tâche automatique, alerte du matin, purge…).                               |
| « en tant que X »                                      | Un administrateur a usurpé le compte de X : l’action est à son nom, avec la mention de X.           |
| « poste ouvert par X · code vérifié »                  | Un caissier a travaillé sur la session ouverte par X en tapant son code personnel.                  |
| « poste ouvert par X · caissier déclaré, non vérifié » | Le code n’était pas exigé : le caissier est seulement déclaré (réglage « Changement de caissier »). |

## Modifications non attribuées

Cochez « Modifications non attribuées (faites hors de l’application, ou sans action enregistrée) ». La liste montre, sur les 30 derniers jours, ce qui a changé dans la base sans qu’aucune action du journal ne l’explique : la date, l’origine (« directement dans la base » ou « application, sans action enregistrée ») et les données touchées (tables, nombre de lignes). S’il n’y a rien : « Aucune modification non attribuée ces 30 derniers jours : tout est expliqué par le journal. »

Si une ligne apparaît alors que personne de l’équipe technique n’est intervenu, prévenez-la sans attendre (contrôle AUD-01, [Contrôles de cohérence](aide:controles-de-coherence)).

## Règles et contrôles

| Règle                                                                      | Pourquoi                                              | Ce que vous verrez                                                                                        |
| -------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Chaque écriture d’un responsable est notée dans la même opération.         | Aucune modification sans trace.                       | Une ligne par action, avec avant/après.                                                                   |
| Les secrets ne sont pas lisibles dans l’enregistrement des modifications.  | Un journal lisible ne doit pas être un coffre ouvert. | Dans « Données modifiées », les valeurs secrètes sont masquées et les fichiers remplacés par leur taille. |
| L’anonymisation d’un membre efface ses valeurs personnelles du journal.    | Droit à l’effacement (RGPD).                          | Les anciennes lignes ne gardent plus ses données personnelles.                                            |
| Les faits (connexions, exports, envois…) n’ont pas de bouton « Annuler… ». | On ne peut pas défaire un fait.                       | La ligne se lit, sans bouton.                                                                             |
| Seul un administrateur ouvre le journal.                                   | Il contient le détail de la vie de l’épicerie.        | Les autres rôles sont renvoyés à l’accueil.                                                               |

## Si ça ne marche pas

- Pas de bouton « Annuler… » sur une ligne : l’action date d’avant l’enregistrement détaillé des modifications, c’est un fait (connexion, export…), ou elle a déjà été annulée (la ligne indique « annulée le … par … »).
- Vous cherchez qui a modifié une fiche : filtrez sur l’objet (par exemple « member ») ou ouvrez le journal depuis la fiche.
- Une action est bien faite mais la ligne est absente : actualisez la page ; sinon, regardez « Modifications non attribuées ».
