---
title: Les clôtures Z de la caisse
module: compta
roles: [COMPTA]
routes: [/compta/clotures-z]
rules: []
related:
  [
    cloturer-la-caisse,
    exporter-le-fec,
    regles-et-controles-de-la-comptabilite,
    que-faire-si-comptabilite,
  ]
order: 70
updated: 2026-12-12
---

## À quoi ça sert

Une **clôture Z** fige les totaux de la caisse pour une période : une **journée**, un **mois** ou une **année**. Après elle, plus aucun ticket ne peut être ajouté à cette période et ses totaux ne changent plus. C’est ce qui rend le journal de la caisse **inaltérable** (loi anti-fraude à la TVA, art. 286 I 3° bis du CGI, selon la décision d’architecture de l’application, ADR 0016). Ne la confondez pas avec la clôture de la caisse du tiroir ([Clôturer la caisse](aide:cloturer-la-caisse)) ni avec la clôture de l’exercice comptable ([Clôturer l’exercice](aide:cloturer-l-exercice)).

L’écran [Clôtures Z](app:/compta/clotures-z) a quatre blocs : « À clôturer », « Clôtures faites », « Contrôle de l’intégrité » et, pour l’administrateur, « Archive pour un contrôleur ».

## À clôturer

Le tableau liste ce qui reste à clôturer, le plus ancien d’abord : la « Période » (Journée, Mois ou Année), le nombre de « Documents » et l’« État » : « Prête », ou ce qu’il faut faire d’abord. Une tâche de nuit clôture seule les journées passées dont la caisse est fermée ; vous n’avez donc en principe qu’à vérifier. Pour clôturer vous-même :

1. Cliquez sur « Clôturer » à la ligne voulue (le bouton n’est actif que si l’état est « Prête »).
2. Lisez la confirmation « Clôturer … ? » : « La clôture Z est définitive : elle fige les totaux de la période et plus aucun ticket ne pourra y être ajouté. Elle ne se refait pas. » puis confirmez avec « Clôturer ».

Les règles de l’ordre :

- Une **journée** se clôture dans l’ordre (la plus ancienne d’abord) et une fois la caisse fermée.
- Un **mois** se clôture quand il est terminé et que toutes ses journées avec tickets sont clôturées.
- Une **année** se clôture quand elle est terminée et que tous ses mois sont clôturés.

## Clôtures faites

La liste des clôtures (filtre « Afficher » : Tout, Journées, Mois, Années) donne pour chacune : la période, la date de clôture, le nombre de tickets, d’annulations, d’avoirs, le « Total net » et le « Cumul perpétuel » (le grand total qui ne baisse jamais). Le bouton « Ticket Z » ouvre le document à imprimer pour le classeur de la caisse (« Imprimez-le pour le classeur de la caisse. ») : tickets, annulations, avoirs, ventes, remboursements, **TOTAL NET**, TVA par taux (TTC), règlements par mode, premier et dernier numéros, **GRAND TOTAL PERPÉTUEL** et rang du journal.

## Contrôle de l’intégrité

« Lancer le contrôle » recalcule la chaîne signée du journal de caisse, relit chaque ticket et chaque clôture, et dit si quelque chose a été modifié **hors de l’application**. Le résultat est « Journal intact » ou « Anomalie détectée », avec le nombre d’entrées du journal, la dernière empreinte et la date du contrôle. Chaque point de contrôle fautif est listé avec son code et les lignes concernées :

| Code   | Ce qui est vérifié                                                                 |
| ------ | ---------------------------------------------------------------------------------- |
| FIS-02 | Le journal de la caisse est une chaîne intacte et signée.                          |
| FIS-01 | Chaque ticket est identique à son scellé.                                          |
| FIS-03 | Les documents de chaque poste sont numérotés sans trou et scellés en chaîne.       |
| FIS-07 | Les tickets récents portent le scellé de leur poste.                               |
| FIS-04 | Les clôtures égalent le recalcul des tickets, le cumul perpétuel ne baisse jamais. |
| FIS-05 | Aucun paiement en espèces ne dépasse le plafond légal.                             |
| FIS-06 | Le journal de la caisse est signé avec une clé hors de la base.                    |

Si le journal n’est pas signé, l’écran dit « Le journal n’est pas signé : la clé de signature n’est pas posée sur le serveur. La chaîne reste vérifiable, pas les signatures. »

## Archive pour un contrôleur (administrateur)

Réservée à l’administrateur. Elle télécharge, pour une période (« Du », « Au »), les tickets, lignes, règlements, clôtures et le journal chaîné dans un **fichier signé**, à conserver **hors du serveur**, au minimum après chaque clôture annuelle (six ans, indique l’écran). « Vérifier un fichier d’archive » contrôle les sections, la chaîne du journal et la signature : « Archive conforme » ou « Archive non conforme ». Un fichier qui n’est pas une archive donne « Ce fichier n’est pas une archive fiscale (JSON attendu). » ; une date de début après la date de fin donne « La date de début suit la date de fin. »

## Règles et contrôles

| Règle                                                                               | Pourquoi                                                       | Ce que vous verrez                                                                                                                                          |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une clôture ne se refait pas.                                                       | Elle est définitive.                                           | « Cette période est déjà clôturée : une clôture ne se refait pas. »                                                                                         |
| Une journée à venir ne se clôture pas.                                              | Les tickets ne sont pas encore tous là.                        | « Une journée à venir ne se clôture pas. »                                                                                                                  |
| Les journées se clôturent dans l’ordre.                                             | Une journée clôturée plus tard verrouillerait les précédentes. | « Le 2026-12-05 est déjà clôturé : les journées se clôturent dans l’ordre. » ; dans le tableau : « Clôturez d’abord la journée précédente (dans l’ordre). » |
| Aucune session de caisse ouverte.                                                   | Tous les tickets du jour doivent être arrivés.                 | « Une session de caisse est encore ouverte : clôturez la caisse d’abord. »                                                                                  |
| Il faut au moins un ticket.                                                         | Une période vide ne se clôture pas.                            | « Aucun ticket ce jour-là : rien à clôturer. » ; « Aucun ticket sur cette période : rien à clôturer. »                                                      |
| Un mois ou une année se clôture une fois terminé, après ses journées (ou ses mois). | Un mois est la somme de ses jours.                             | « La période n’est pas terminée. » ; « Clôturez d’abord les journées : … » ; « Clôturez d’abord les mois : … »                                              |
| Une période de début invalide est refusée.                                          |                                                                | « Début de période invalide. »                                                                                                                              |

## Si ça ne marche pas

- Le bouton « Clôturer » est grisé : lisez la colonne « État », elle dit quoi faire d’abord.
- « Session(s) de caisse encore ouverte(s) » : [clôturez la caisse](aide:cloturer-la-caisse).
- « Anomalie détectée » : notez les codes et les lignes affichés et prévenez l’administrateur ; ne tentez pas de corriger vous-même.
