---
title: Postes et sessions de caisse
module: admin
roles: [ADMIN]
routes: [/admin/caisse]
rules: [R-ADM-03, R-SES-03, R-SES-05, R-SES-06, R-CPT-05]
related: [cloturer-la-caisse, caisse-hors-ligne, a-surveiller-et-alertes, seuils-d-alerte]
order: 90
updated: 2026-12-12
---

## À quoi ça sert

[Administration › Caisse](app:/admin/caisse) montre les postes de caisse connus de l’application et les sessions de caisse (une session = la journée de toute l’épicerie, du premier ticket à la clôture). C’est là qu’un responsable débloque une situation : une session oubliée, des tickets arrivés après la clôture, une clôture à refaire.

## Les postes de caisse

Le tableau « Postes de caisse » liste, pour chaque poste : son nom (avec « historique » s’il n’est plus utilisé), la date de son « Dernier envoi » (la dernière fois qu’il a envoyé des opérations au serveur) et l’état de sa « Session » : « ouverte » ou « fermée ».

Les ventes encore en attente d’envoi ne se voient pas ici : le serveur ne les connaît qu’une fois reçues. Elles s’affichent sur le poste lui-même (indicateur de la caisse). Un poste dont le « Dernier envoi » est très ancien alors qu’il vend est un poste dont les tickets attendent peut-être sur place : voir [Caisse hors ligne](aide:caisse-hors-ligne).

## Les sessions

Le tableau « Sessions de caisse » liste les 60 dernières : date d’ouverture, poste, tickets, ventes, écart. Cliquez sur la date d’ouverture pour ouvrir le « Rapport de session » : nombre de tickets (et d’annulations), total des ventes, détail par moyen de règlement, encaissements hors ventes en espèces, fond initial, puis, si la session est clôturée, espèces théoriques, comptées, écart, dépôt en banque, nouveau fond, chèques et cartes (comptés et calculés), commentaire. « Imprimer » imprime le rapport.

### Clôturer une session oubliée

Pour une session « ouverte » dont personne ne s’occupe (poste perdu, journée oubliée) :

1. « Clôturer » sur la ligne.
2. La fenêtre « Clôturer sans comptage » explique : la session sera clôturée sans compter le tiroir, le fond de caisse attendu est retenu, et le motif est conservé dans le journal. Saisissez le « Motif » (3 caractères au moins).
3. « Clôturer la session ». Le commentaire de la clôture commence par « Clôture administrative : ».

Si possible, laissez plutôt un caissier clôturer avec le vrai comptage : [Clôturer la caisse](aide:cloturer-la-caisse).

### Régulariser une clôture

Quand le bouton « Régulariser (N) » apparaît, N tickets sont arrivés **après** la clôture (un poste resté hors ligne). La fenêtre « Régulariser la clôture ? » précise que la synthèse et l’écart sont recalculés avec eux ; le comptage du tiroir ne change pas. Selon l’état de l’écriture comptable :

- écriture en brouillon : elle est recalculée ;
- écriture déjà validée : une écriture de régularisation est ajoutée, l’écriture validée ne change pas.

Un message vert indique ensuite « Clôture régularisée : espèces attendues …, écart … ».

### Rouvrir une session

« Rouvrir » (visible sur une session clôturée avec comptage) supprime le comptage de la clôture : la caisse pourra de nouveau y encaisser. La fenêtre « Rouvrir cette session ? » le rappelle ; l’action est journalisée.

## Règles et contrôles

| Règle                                                                            | Pourquoi                                | Ce que vous verrez                                                                                                |
| -------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Une session ne se clôture qu’une fois.                                           | Le comptage est définitif.              | « Cette session est déjà clôturée. »                                                                              |
| Une seule session est ouverte à la fois pour toute l’épicerie.                   | Un tiroir, une clôture.                 | À la réouverture : « Une autre session de caisse est ouverte : clôturez-la avant de rouvrir celle-ci. »           |
| On ne rouvre pas une session dont l’écriture comptable est validée.              | Une écriture validée ne se modifie pas. | « L’écriture comptable de cette session est validée : contre-passez-la d’abord. » (Comptabilité)                  |
| On ne rouvre pas une journée clôturée par un Z.                                  | Une journée clôturée est définitive.    | « La journée du … est clôturée (Z) : sa session ne peut plus être rouverte. »                                     |
| On ne rouvre que ce qui est clôturé ; on ne régularise que ce qui a un comptage. | Le calcul repose sur le comptage.       | « Cette session n’est pas clôturée. » ; « Cette session n’a pas de comptage de clôture. »                         |
| Le motif d’une clôture sans comptage fait au moins 3 caractères.                 | Le trésorier doit comprendre pourquoi.  | Le bouton de la fenêtre reste bloqué.                                                                             |
| Une session ouverte depuis plus de 24 h (réglable) est signalée.                 | Elle a sans doute été oubliée.          | « À surveiller » : « Session(s) de caisse ouverte(s) depuis plus d’une journée : à clôturer. » ; contrôle SES-01. |

## Si ça ne marche pas

- La caisse dit qu’une session de la veille n’est pas clôturée : un caissier la clôture ([détails](aide:cloturer-la-caisse)) ; à défaut, « Clôturer » ici avec un motif.
- L’écart de la session est inattendu (contrôle SES-02) : ouvrez son rapport, regardez les tickets reçus après la clôture, et utilisez « Régulariser » si besoin.
- Le bouton « Rouvrir » est absent : il n’existe que pour une session clôturée avec comptage.
