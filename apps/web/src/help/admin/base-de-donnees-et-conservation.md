---
title: La base de données, la conservation et la purge
module: admin
roles: [ADMIN]
routes: [/admin/base]
rules: [R-ADM-05, R-ADM-04, R-MBR-08, R-STA-04]
related: [sauvegardes-de-la-base, registre-rgpd, a-surveiller-et-alertes, exporter-en-excel]
order: 150
updated: 2026-12-12
---

## À quoi ça sert

Une base qui grossit sans fin finit par ralentir, remplir le disque et garder des données personnelles trop longtemps. [Administration › Base de données](app:/admin/base) permet de **voir la taille**, de **décider combien de temps** chaque sorte de donnée est conservée, de **purger** les données anciennes et d’**anonymiser** les adhérents inactifs.

Ce qui est purgé : les journaux, les courriels envoyés, les traces techniques. **Les données utiles ne sont jamais purgées ici** : tickets, clôtures, cagnottes, comptabilité, factures et stock sont des pièces légales (6 ans pour les tickets, 10 ans pour la comptabilité et les cagnottes).

## Voir la taille

La carte « Taille de la base de données » (relevée chaque semaine et après chaque purge) donne la taille de la base, l’espace libre du disque du serveur, ce qu’une purge ferait gagner maintenant, les dix tables les plus lourdes et une courbe d’évolution. Deux alertes s’affichent si besoin : « La base dépasse le seuil d’alerte : regardez les plus gros consommateurs ci-dessous. » et « Le disque du serveur manque de place. »

Après une grosse purge, PostgreSQL réutilise la place libérée mais ne rend pas le disque au système : pour réduire vraiment le fichier, un technicien peut lancer une compaction à un moment calme. L’application ne le fait jamais seule.

## Régler la conservation

1. Dans la carte « Conservation des données », le tableau « Obligations légales (jamais purgées) » rappelle les durées minimales.
2. Pour chaque type de donnée (courriels, erreurs du serveur, journal des connexions, signalements clos, historique des prix, journal d’audit par famille, journaux de modifications…), la ligne indique ce qui est supprimé, ce qui reste, la nature (« Obligation légale », « Métier », « Technique »), le minimum éventuel et un champ « Durée » (en jours ou en mois). **Vide (« Toujours »)** : jamais purgé.
3. Cochez ce que vous voulez :
   - « Purger automatiquement chaque nuit (entre 2 h et 5 h) » (désactivé tant que vous ne le cochez pas) ;
   - « Garder une copie compressée de ce qui est purgé (téléchargeable 30 jours) » ;
   - « Anonymiser chaque nuit les adhérents inactifs depuis » N an(s) (désactivé d’origine, 3 ans proposés) ;
   - « Alerte si la base dépasse (Mo) » et « Alerte si l’espace libre passe sous (%) » : vide, pas d’alerte.
4. « Enregistrer ».

Une durée plus courte que le minimum est refusée. Une durée plus courte que celle conseillée est acceptée mais accompagnée d’un avertissement orange sous la ligne.

## Purger

La carte « Purge » montre, par type de donnée, ce qu’une purge supprimerait **maintenant** : la date limite, le nombre de lignes et la taille. Rien n’est supprimé tant que vous ne confirmez pas.

1. Lisez le tableau. « Recalculer l’aperçu » l’actualise.
2. Cochez « Garder une copie compressée » si vous voulez pouvoir retrouver les lignes.
3. « Purger maintenant » : la fenêtre « Purger maintenant ? » rappelle le nombre de lignes et la taille, et que l’opération est notée dans le journal d’audit et **ne peut pas être annulée**. « Purger » confirme.
4. La purge tourne en arrière-plan : « Purge en cours : … » puis « Dernière purge (manuelle, …) : N ligne(s), base de X à Y. » Si le temps imparti est épuisé, le reste est purgé à la prochaine fois.

## Adhérents inactifs

La carte « Adhérents inactifs » liste ceux qui n’ont aucune activité depuis N ans (connexion, achat, cagnotte, paiement, adhésion, précommande). « Anonymiser maintenant » efface leur nom, adresse, courriel, téléphone et identifiants ; les montants restent pour la comptabilité. **C’est définitif** (RGPD).

Un adhérent avec une cagnotte non nulle, un rôle, une précommande ou un signalement ouvert n’est **jamais** anonymisé : il apparaît dans la liste avec « Exclu : … » et la raison.

## Archives des purges

Les copies compressées (une ligne par ligne supprimée) apparaissent sous « Archives des purges » : « Télécharger » pour les ranger en lieu sûr, « Supprimer » pour les effacer du serveur (« Supprimer cette archive ? »). Elles contiennent des données personnelles et s’effacent d’elles-mêmes du serveur après 30 jours.

## Exporter toute la base

Le bouton « Exporter toute la base » en haut de toutes les pages d’Administration télécharge un classeur Excel avec une feuille par table (à garder en lieu sûr : il contient toutes les données). Les mots de passe, les sessions, la file des courriels et les clés de notification n’en font pas partie. Chaque export est noté dans le journal.

## Règles et contrôles

| Règle                                                                               | Pourquoi                                                                          | Ce que vous verrez                                                                                 |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Une durée est un nombre entier d’au moins 1, ou vide.                               | « Vide » veut dire « toujours » ; 0 n’aurait pas de sens.                         | « Nombre entier d’au moins 1, ou vide. » ; « Au moins 1 (ou « Toujours » pour ne jamais purger). » |
| Une durée ne peut pas descendre sous un minimum légal ou de sécurité.               | Les pièces légales doivent rester ; les journaux servent à comprendre et annuler. | « Obligation légale : N mois au moins. … » ou « Minimum de sécurité : N jour(s) au moins. … »      |
| Le délai d’anonymisation est d’au moins 1 an.                                       | Ne pas effacer des gens encore actifs.                                            | « Au moins 1 an. »                                                                                 |
| Les alertes de taille : au moins 50 Mo ; disque libre entre 1 et 90 %.              | Un seuil absurde n’alerterait jamais ou toujours.                                 | « Au moins 50 Mo. » ; « Entre 1 et 90. »                                                           |
| Une seule purge à la fois.                                                          | Éviter deux suppressions concurrentes.                                            | « Une purge est déjà en cours. »                                                                   |
| Purger et anonymiser demandent une confirmation.                                    | Ces actions sont définitives.                                                     | Fenêtres « Purger maintenant ? » et « Anonymiser les adhérents inactifs ? »                        |
| Les adhérents avec cagnotte, rôle, précommande ou signalement ouvert sont protégés. | On ne supprime pas ce qui est encore utile.                                       | Ligne « Exclu : … ».                                                                               |

## Si ça ne marche pas

- « La base dépasse le seuil d’alerte » : regardez les tables les plus lourdes ; souvent un journal ou les courriels. Raccourcissez leur durée, puis « Purger maintenant ».
- « Le disque du serveur manque de place » : purgez, et demandez à la personne qui s’occupe du serveur de libérer de l’espace ; ne tardez pas.
- La purge se termine par une erreur : le message figure dans la ligne « Dernière purge » ; relancez, puis signalez-le si elle persiste.
- Pour les sauvegardes (ce qui est copié, ce qu’il faut vérifier) : [Sauvegardes](aide:sauvegardes-de-la-base).
