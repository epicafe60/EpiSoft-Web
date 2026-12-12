---
title: Importer des membres
module: stats
roles: [ADHERENTS]
rules: [R-IMP-02, R-IMP-04]
related: [assistant-d-import, regles-et-controles-des-imports, importer-des-produits]
order: 30
updated: 2026-12-12
---

## À quoi ça sert

Créer des membres en masse, compléter le courriel ou le téléphone de membres existants, et caler une cagnotte sur le solde d’un fichier. Un membre est reconnu par son **courriel**, son **identifiant** ou son **nom et prénom**.

## Pas à pas

1. Dans [Imports](app:/imports), choisissez « Membres » et le fichier (voir [L’assistant d’import](aide:assistant-d-import)).
2. Décidez de la cagnotte : cochez **Corriger la cagnotte quand le solde du fichier diffère (opération de correction de l’écart, jamais une addition)** seulement si le solde du fichier doit être la référence.
3. Cliquez sur **Aperçu** et lisez le tableau. Un changement de cagnotte s’affiche « Solde cagnotte : ancien → nouveau ».
4. Cliquez sur **Appliquer l’import**.

Colonnes reconnues en « Fichier libre » : Nom (obligatoire), Prénom (obligatoire), Courriel, Téléphone, Identifiant, Solde cagnotte, N° membre.

## Ce qui se passe à l’application

- Un membre nouveau est créé **avec son propre foyer** dont il est le référent.
- Pour un membre existant, seuls le **courriel** et le **téléphone** sont mis à jour.
- Le solde appartient au foyer : une écriture de **correction** de l’écart est créée seulement si la case est cochée, de façon que le foyer finisse exactement au solde du fichier.

## Règles et contrôles

| Règle                                                                    | Pourquoi                                   | Ce que vous verrez                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Le nom et le prénom sont obligatoires.                                   | Identifier la personne.                    | « Nom ou prénom manquant. » / « Nom ou prénom trop long. »                                             |
| Le courriel doit être valide.                                            | Il sert aux messages et à la récupération. | « Courriel invalide. »                                                                                 |
| L’identifiant ne contient que lettres, chiffres, _ . -.                  | Il ne doit pas ressembler à un courriel.   | « Identifiant invalide (lettres, chiffres, _ . - seulement). »                                         |
| Le téléphone et le solde doivent être valides.                           | Éviter les valeurs absurdes.               | « Téléphone trop long. » / « Solde invalide. »                                                         |
| Pas de doublon de courriel ou d’identifiant.                             | Un compte = une personne.                  | « Courriel ou identifiant en double dans le fichier. » / « Courriel ou identifiant déjà utilisé. »     |
| Le courriel d’un compte de l’équipe ne change que par un administrateur. | C’est son adresse de récupération.         | « Courriel d’un compte de l’équipe (bénévole avec un rôle) : seul un administrateur peut le changer. » |
| Un seul solde cible par foyer.                                           | La cagnotte appartient au foyer.           | « Solde différent d’une autre ligne du même foyer (ligne N). »                                         |
| Le solde n’est corrigé que sur demande.                                  | Une cagnotte est de l’argent.              | Sans la case cochée, aucun mouvement de cagnotte n’est créé.                                           |

## Si ça ne marche pas

Voir [Règles et contrôles des imports](aide:regles-et-controles-des-imports). Pour effacer un doublon créé par erreur, passez par la fiche du membre.
