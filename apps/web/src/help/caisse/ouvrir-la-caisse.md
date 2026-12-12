---
title: Ouvrir la caisse
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-SES-01, R-SES-05]
related: [premier-jour-de-caissier, cloturer-la-caisse, caisse-hors-ligne]
updated: 2026-12-12
---

## À quoi ça sert

La « session de caisse » est celle de la journée et de toute l’épicerie : un seul tiroir, une seule clôture. Elle est ouverte par la première personne qui arrive, sur n’importe quel poste.

## Pas à pas

1. Ouvrez [la caisse](app:/caisse).
2. **Premier lancement sur un navigateur :** l’écran « Préparation de la caisse » enregistre ce navigateur comme poste de caisse, avec un nom généré (par exemple POSTE-K7M2). Cela demande le réseau et ne se fait qu’une fois. Vous n’avez rien à retenir.
3. **Si la caisse n’est pas encore ouverte aujourd’hui :** l’écran « Ouvrir la caisse » propose un fond de caisse. C’est le fond laissé à la clôture précédente. Comptez ce qu’il y a vraiment dans le tiroir, corrigez le montant si besoin, puis « Ouvrir la session ».
4. **Si quelqu’un l’a déjà ouverte :** vous la rejoignez sans rien saisir. Vous arrivez directement sur l’écran de vente.

## Règles et contrôles

| Règle                                                          | Pourquoi                                                                             | Ce que vous verrez                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Une seule session ouverte à la fois.                           | Un tiroir, un comptage, une clôture.                                                 | Vous rejoignez la session ouverte au lieu d’en créer une.                          |
| Le fond de caisse est un montant positif ou nul.               | Un fond négatif n’a pas de sens.                                                     | « Montant invalide. »                                                              |
| La session d’un jour passé doit être clôturée avant de vendre. | La caisse est celle de la journée : on compte les espèces avant de repartir de zéro. | « La caisse d’hier n’est pas clôturée », avec le bouton « Clôturer cette caisse ». |
| Ouvrir est possible sans réseau.                               | Une permanence ne doit pas être bloquée par une panne.                               | « (Hors ligne : la session sera envoyée au retour du réseau.) »                    |

Pendant un inventaire, les ventes peuvent être suspendues par un responsable : l’écran affiche alors « Ventes suspendues : inventaire en cours. »

## Si ça ne marche pas

- « Le serveur est injoignable : la première ouverture de la caisse demande le réseau. » : le navigateur n’a jamais été enregistré. Rétablissez le réseau puis « Réessayer ».
- La caisse d’hier n’est pas clôturée : [clôturez-la](aide:cloturer-la-caisse), une nouvelle caisse s’ouvrira ensuite.
