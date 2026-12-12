---
title: Les seuils d’alerte
module: admin
roles: [ADMIN]
rules: [R-ADM-01, R-SES-02, R-SES-06]
related:
  [
    parametres-de-l-application,
    a-surveiller-et-alertes,
    tickets-a-verifier,
    regles-et-controles-de-la-caisse,
    regles-et-controles-des-appros,
  ]
order: 30
updated: 2026-12-12
---

## À quoi ça sert

Les seuils décident de ce que l’application trouve « inhabituel » : une quantité trop forte, une remise trop grosse, une sauvegarde en retard… À partir du seuil, l’application prévient : le caissier avant d’encaisser, les responsables dans « À surveiller ». **Une alerte n’empêche jamais une vente** : c’est un second regard, pas une interdiction.

## Pas à pas

1. Ouvrez [Paramètres](app:/admin/parametres) et la carte « Seuils d’alerte ».
2. Changez les valeurs voulues (une virgule ou un point pour les décimales). Une valeur dépasse le seuil quand elle lui est **strictement supérieure**.
3. « Enregistrer ». « Remettre les valeurs par défaut » replace toutes les valeurs d’origine dans les champs : il faut ensuite cliquer sur « Enregistrer ».

## Les 21 seuils

| Seuil (unité)                                                 | Valeur d’origine | Ce qui se passe au-delà                                                                                                                                                                        |
| ------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Quantité d’une ligne de ticket (unités)                       | 50               | À la caisse : « … : quantité de X. Est-ce bien la bonne quantité ? »                                                                                                                           |
| Montant d’une ligne de ticket (€)                             | 150              | « … : X € sur une seule ligne. »                                                                                                                                                               |
| Montant d’un ticket (€)                                       | 300              | « Ticket de X € : montant élevé. »                                                                                                                                                             |
| Écart du prix saisi avec le catalogue (%)                     | 50               | « … : X au lieu de Y (prix habituel). » Sert aussi à repérer les grosses variations dans une grille de changement de prix.                                                                     |
| Remise sur une ligne (%)                                      | 30               | « … : remise de N %. »                                                                                                                                                                         |
| Monnaie à rendre (€)                                          | 50               | « Monnaie à rendre : X. Vérifiez la somme remise par le client. »                                                                                                                              |
| Écart de caisse à la clôture (commentaire exigé) (€)          | 5                | La clôture exige un commentaire d’au moins 3 caractères.                                                                                                                                       |
| Horloge du poste en avance de plus de (minutes)               | 10               | L’heure du poste est remplacée par celle du serveur : « L’horloge du poste de caisse est en avance : vérifiez la date et l’heure du poste. L’opération est enregistrée à l’heure du serveur. » |
| Ticket daté de plus de (heures)                               | 72               | « Ce ticket est très ancien (poste resté hors ligne ?) : vérifiez la date du ticket. »                                                                                                         |
| Variation du prix d’achat à la réception (%)                  | 20               | À la réception : « … : prix d’achat A → B (+N %). »                                                                                                                                            |
| Écart d’inventaire d’un produit (%)                           | 30               | Le produit est signalé avant de valider l’inventaire.                                                                                                                                          |
| Écart d’inventaire d’un produit (valeur) (€)                  | 50               | Idem (le produit est signalé si l’un des deux seuils est dépassé).                                                                                                                             |
| Écart d’inventaire total (valeur) (€)                         | 200              | Le total de l’inventaire est signalé.                                                                                                                                                          |
| Versement sur une cagnotte (€)                                | 200              | Fiche du foyer : « Gros versement : vérifiez le montant ». En caisse, le versement est enregistré et signalé : « Versement de X € sur une cagnotte : montant élevé. »                          |
| Correction d’une cagnotte (€)                                 | 50               | Fiche du foyer : « Grosse correction de cagnotte ».                                                                                                                                            |
| Caisse hors ligne depuis plus de (minutes)                    | 30               | Bandeau au-dessus de la caisse : « La caisse est hors ligne depuis un moment : les ventes sont gardées, mais vérifiez le réseau. »                                                             |
| Données de la caisse non rafraîchies depuis plus de (minutes) | 60               | « Les prix et les soldes de la caisse n’ont pas été rafraîchis depuis longtemps. »                                                                                                             |
| Ticket en attente d’envoi depuis plus de (minutes)            | 15               | « Des tickets attendent d’être envoyés depuis plus de quelques minutes. »                                                                                                                      |
| Session de caisse ouverte depuis plus de (heures)             | 24               | Bandeau « La session de caisse est ouverte depuis plus d’une journée : pensez à la clôturer. » ; ligne dans « À surveiller » ; contrôle SES-01.                                                |
| Dernière sauvegarde plus ancienne que (heures)                | 26               | « À surveiller » : « La dernière sauvegarde date de N h. » ; contrôle BKP-01.                                                                                                                  |
| Clôture : un autre caissier a vendu depuis moins de (minutes) | 15               | À la clôture : « Un autre caissier est encore actif » ; un poste sans nouvelles depuis plus de ce délai est signalé.                                                                           |

## Règles et contrôles

| Règle                                                                                                      | Pourquoi                                           | Ce que vous verrez                                                                    |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Une valeur est un nombre positif ou nul, de 100 000 au plus.                                               | Un seuil négatif n’aurait pas de sens.             | « Nombre attendu. » ; « Pas de valeur négative. »                                     |
| Un seuil qui manque (ajouté par une mise à jour) prend sa valeur d’origine, sans effacer vos autres choix. | Une mise à jour ne doit pas perdre vos réglages.   | La nouvelle ligne apparaît avec sa valeur d’origine.                                  |
| Une alerte ne bloque jamais la vente.                                                                      | Le client attend à la caisse.                      | Un second regard : « Corriger le ticket » ou « C’est correct, encaisser ».            |
| Un ticket avec un avertissement est enregistré et reste à examiner.                                        | Un responsable doit pouvoir le vérifier plus tard. | « Tickets enregistrés avec un avertissement » dans [Surveillance](app:/surveillance). |

## Si ça ne marche pas

- Trop d’alertes inutiles : relevez le seuil concerné (par exemple le montant d’une ligne, si l’épicerie vend de gros volumes).
- Une valeur ne se met pas à jour sur une caisse : le poste lit les seuils en rafraîchissant ses données ; attendez qu’il soit en ligne.
- Les seuils des alertes de taille de la base et d’espace disque se règlent ailleurs : [Base de données](aide:base-de-donnees-et-conservation).
