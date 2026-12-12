---
title: Plan comptable, journaux et exercices
module: compta
roles: [COMPTA]
routes: [/compta/plan]
rules: [R-CPT-01, R-CPT-02, R-CPT-03, R-CPT-06]
related:
  [
    saisir-une-ecriture,
    cloturer-l-exercice,
    regles-et-controles-de-la-comptabilite,
    que-faire-si-comptabilite,
  ]
order: 20
updated: 2026-12-12
---

## À quoi ça sert

L’écran [Plan comptable](app:/compta/plan) regroupe quatre listes qui servent de base à toutes les écritures : les **comptes**, les **journaux**, les **exercices** et les **guides de saisie**. On y touche rarement : le plan comptable de l’association est déjà en place.

## Les comptes

Un compte est identifié par un **numéro à 6 chiffres** et un libellé. Le premier chiffre donne la classe : par exemple 4 pour les tiers (fournisseurs, adhérents), 5 pour la banque et la caisse, 6 pour les charges, 7 pour les produits. Chaque compte a un **sens habituel** : Débiteur, Créditeur ou Mixte. C’est une indication de lecture : elle n’empêche aucune écriture.

### Chercher, ajouter, modifier

1. La zone « Numéro ou libellé » filtre la liste : un numéro (ou son début) ou un morceau du libellé.
2. « Compte » ouvre « Nouveau compte » : « Numéro (6 chiffres) », « Libellé », « Sens habituel », case « Compte actif ». Cliquez sur « Enregistrer ».
3. « Modifier » sur une ligne ouvre « Modifier le compte ».
4. « Supprimer » n’est proposé que pour un compte qu’**aucune écriture** n’utilise. L’application demande « Supprimer le compte 123456 ? » (« Le compte n’est utilisé par aucune écriture. »).

Un compte déjà utilisé ne se supprime pas : **décochez « Compte actif »** (il apparaît avec la mention « Inactif » et n’est plus proposé pour les nouvelles écritures).

## Les journaux

Un journal range les écritures par nature (ventes, banque, achats, opérations diverses, à-nouveaux). Dans la carte « Journaux », « Désactiver » / « Réactiver » rend un journal indisponible ou disponible. Pour en ajouter un : « Code » (5 caractères au plus, majuscules et chiffres), « Libellé », puis « Ajouter ».

## Les exercices

Un exercice a un libellé, une date de début et une date de fin. La carte « Exercices » montre pour chacun la période, le nombre d’écritures (dont les brouillons) et l’état : « Ouvert » ou « Clôturé ». Pour en créer un : « Libellé », « Début », « Fin », puis « Créer l’exercice ». Deux exercices ne peuvent pas se chevaucher. La clôture se fait dans [Clôturer l’exercice](aide:cloturer-l-exercice). À la clôture, l’application crée elle-même l’exercice suivant s’il n’existe pas.

## Les guides de saisie

La carte « Guides de saisie » liste les modèles d’écriture. On les crée depuis une écriture (« Enregistrer comme guide », voir [Saisir une écriture](aide:saisir-une-ecriture)) ; ici on peut seulement les **supprimer** (« Supprimer ce guide ? » : « Le guide de saisie « … » sera supprimé. »).

## Règles et contrôles

| Règle                                                                                  | Pourquoi                                                 | Ce que vous verrez                                                     |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| Le numéro d’un compte a 6 chiffres.                                                    | Tous les comptes ont la même forme.                      | « Numéro à 6 chiffres. »                                               |
| Le libellé d’un compte est obligatoire.                                                | Sans libellé, personne ne sait à quoi sert le compte.    | « Libellé requis. »                                                    |
| Deux comptes n’ont pas le même numéro.                                                 | Le numéro identifie le compte.                           | « Le compte 707000 existe déjà. »                                      |
| Le numéro d’un compte utilisé ne change plus.                                          | Les anciennes écritures resteraient sur un autre numéro. | « Le numéro d’un compte déjà utilisé ne peut plus changer. »           |
| Un compte utilisé ne se supprime pas (ni un compte utilisé dans un guide).             | On garde la trace des écritures.                         | « Ce compte est utilisé : désactivez-le plutôt que le supprimer. »     |
| Le code d’un journal a 5 caractères au plus (majuscules et chiffres) et il est unique. | Le code fait partie du numéro d’écriture.                | « 5 caractères au plus. » ; « Ce code de journal existe déjà. »        |
| Le code d’un journal utilisé ne change plus.                                           | Les numéros d’écriture déjà validés le contiennent.      | « Le code d’un journal utilisé ne peut plus changer. »                 |
| Les exercices ne se chevauchent pas, et la fin suit le début.                          | Chaque date appartient à un seul exercice.               | « Cet exercice en chevauche un autre. » ; « La fin précède le début. » |

## Si ça ne marche pas

- Un compte n’apparaît pas dans la saisie : il est inactif. Rouvrez-le avec « Modifier » et cochez « Compte actif ».
- Les numéros de comptes que l’application utilise automatiquement (ventes 707000, banque 512001, cagnotte 411000, TVA, stock…) sont des réglages de l’application, pas des choix de saisie ; ne les désactivez pas : une écriture automatique serait refusée avec « Le compte … est désactivé. »
