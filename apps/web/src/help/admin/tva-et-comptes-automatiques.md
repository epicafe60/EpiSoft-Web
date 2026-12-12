---
title: Le régime de TVA et les comptes automatiques
module: admin
roles: [ADMIN, COMPTA]
rules: [R-ADM-01, R-CPT-08]
related: [parametres-de-l-application, postes-et-sessions-de-caisse, controles-de-coherence]
order: 50
updated: 2026-12-12
---

## À quoi ça sert

Deux cartes de [Paramètres](app:/admin/parametres) concernent la comptabilité : le **régime de TVA** de l’association et les **comptes** utilisés par les écritures que l’application génère seule (clôtures de caisse, factures…). Un changement ici doit se décider avec la personne qui tient les comptes.

## Le régime de TVA

La carte « Régime de TVA » affiche « Régime actuel : » suivi du régime, et l’historique : « Depuis le … : … ».

| Régime                                                         | Effet                                                                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Assujettie à la TVA                                            | TVA par taux sur les tickets, les clôtures et les états ; écritures de TVA.                                   |
| Franchise en base de TVA (art. 293 B du CGI)                   | Aucune TVA facturée ni récupérable : les ventes sont comptées TTC et les factures fournisseurs en charge TTC. |
| Exonérée de TVA (art. 261 du CGI, organisme sans but lucratif) | Idem.                                                                                                         |

### Changer de régime

1. Choisissez le « Nouveau régime » et la date « À partir du ».
2. « Enregistrer ».

Le changement s’applique **à partir de la date**, jamais en arrière : il ne modifie aucune opération passée. L’historique garde chaque changement.

## Les comptes des écritures automatiques

La carte « Comptes des écritures automatiques » donne le numéro de compte (6 chiffres) de chaque ligne que l’application génère : Ventes, Achats, Caisse espèces, Chèques à encaisser, Cartes à encaisser, Banque, Cagnottes (dette envers les adhérents), Adhésions, Dons, Autres produits, Écarts de caisse (charge), Stock, Variation de stock, Résultat : excédent, Résultat : déficit, TVA collectée 20 %, 10 %, 5,5 % et 2,1 %, TVA déductible.

Les valeurs d’origine suivent le plan comptable de l’épicerie (par exemple 707000 pour les ventes, 531000 pour la caisse, 411000 pour les cagnottes). Une écriture validée ne change jamais de compte (elle se contre-passe) : changez ces numéros avant la prochaine génération, pas après.

## Règles et contrôles

| Règle                                                             | Pourquoi                                          | Ce que vous verrez                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Un compte comporte exactement 6 chiffres.                         | Format du plan comptable.                         | « Compte à 6 chiffres. »                                                                                           |
| Un changement de régime ne peut pas viser un exercice clos.       | Une année clôturée ne se modifie pas.             | « Cette date tombe dans l’exercice clos « … » : un changement de régime ne peut pas modifier une année clôturée. » |
| Un seul changement de régime par date.                            | Éviter deux régimes le même jour.                 | « Un changement de régime existe déjà à cette date. »                                                              |
| Le nouveau régime doit différer de celui en vigueur à cette date. | Un changement qui ne change rien n’a pas de sens. | « Ce régime est déjà celui en vigueur à cette date. »                                                              |
| La date est valide.                                               | Éviter une faute de frappe.                       | « Date d’effet invalide. »                                                                                         |

## Si ça ne marche pas

- Une écriture automatique est sur un mauvais compte : corrigez le compte ici pour les suivantes ; l’écriture déjà générée se traite en [comptabilité](app:/compta/ecritures) (une écriture validée ne se modifie pas : elle se contre-passe).
- L’écart entre le compte 411000 et le total des cagnottes : voir le contrôle CPT-03 dans [Contrôles de cohérence](aide:controles-de-coherence).
