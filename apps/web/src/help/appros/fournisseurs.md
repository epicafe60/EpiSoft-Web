---
title: Créer et suivre un fournisseur
module: appros
roles: [APPROS]
routes: [/appros/fournisseurs, /appros/fournisseurs/nouveau, /appros/fournisseurs/$id]
rules: [R-FNR-01, R-FNR-02]
related: [commander, factures-fournisseurs]
updated: 2026-12-29
---

## À quoi ça sert

La fiche fournisseur porte ce dont on a besoin pour commander et payer : coordonnées, minimum de commande, délai de paiement. Ses commandes et factures y sont listées.

## Pas à pas

1. Ouvrez [Fournisseurs](app:/appros/fournisseurs), cherchez d’abord s’il existe déjà (« Rechercher un fournisseur »).
2. Sinon, [créez le fournisseur](app:/appros/fournisseurs/nouveau). Seul le nom est indispensable ; le code (3 à 8 chiffres : région + numéro de séquence) est proposé.
3. Renseignez au besoin le courriel (nécessaire pour envoyer les bons de commande), le **minimum de commande (€ HT)**, le **délai de paiement (jours)** et, pour un fournisseur bio, le certificat (numéro et organisme certificateur).
   Le **lien vers les tarifs** (un lien Drive, par exemple) s’affiche en dessous une fois saisi : cliquez dessus pour ouvrir les tarifs dans un nouvel onglet.
4. Les **notes privées** ne servent qu’à l’équipe.
5. « Enregistrer » : le message « Fiche enregistrée. » confirme.

## À savoir

- Le délai de paiement sert à calculer l’**échéance** des factures de ce fournisseur. Sans délai, le paiement est à réception fin de mois (« Sans effet : paiement à réception fin de mois. »).
- Le code du fournisseur entre dans le **numéro de lot automatique** des produits qui n’impriment pas de lot (pain, viennoiserie) : ne le changez pas sans raison.
- La fiche affiche aussi ses commandes et ses factures, réglées ou à régler.
