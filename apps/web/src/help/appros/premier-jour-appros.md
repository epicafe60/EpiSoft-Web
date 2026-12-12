---
title: Mon premier jour aux approvisionnements
module: appros
roles: [APPROS]
start: true
order: 1
routes: [/appros]
related:
  [
    fournisseurs,
    commander,
    recevoir-une-commande,
    factures-fournisseurs,
    inventaire,
    que-faire-si-appros-et-stock,
  ]
updated: 2026-12-12
---

## À quoi ça sert

[Approvisionnements](app:/appros) regroupe tout ce qui concerne ce que l’épicerie achète : fournisseurs, commandes, réceptions, factures, avoirs, stock, traçabilité et inventaires. Chaque onglet du haut est une étape du même circuit.

## Le circuit d’un achat

1. **Le fournisseur** existe dans [Fournisseurs](app:/appros/fournisseurs). [Détails](aide:fournisseurs).
2. **La commande** se prépare dans [Commandes](app:/appros/commandes), avec des quantités suggérées, puis s’envoie au fournisseur par courriel. [Détails](aide:commander).
3. **La livraison** s’enregistre avec « Réceptionner » : quantités, prix, numéro de lot et date limite. Le stock augmente à ce moment-là. [Détails](aide:recevoir-une-commande).
4. **La facture** arrive : on la saisit dans [Factures](app:/appros/factures), puis on enregistre son règlement. [Détails](aide:factures-fournisseurs).
5. **Un avoir** du fournisseur (remise, retour) se saisit dans [Avoirs](app:/appros/avoirs) et s’impute sur une facture. [Détails](aide:avoirs-fournisseurs).
6. **Le stock** se surveille dans [Stock](app:/appros/stock) : produits à commander, pertes, dates limites. [Détails](aide:stock-pertes-et-valorisation).
7. **L’inventaire** remet le stock en accord avec les rayons. [Détails](aide:inventaire).
8. **La traçabilité** retrouve, en cas de rappel, les clients qui ont acheté un lot. [Détails](aide:tracabilite-et-rappel-de-lot).

## Trois habitudes qui évitent la plupart des problèmes

- **Réceptionnez le jour de la livraison.** Un stock en retard donne des « à commander » faux et des ventes qui passent le stock sous zéro.
- **Recopiez le numéro de lot et la date limite** des produits alimentaires. C’est une obligation légale ([détails](aide:lot-et-date-limite)).
- **Ne corrigez jamais un prix ou une quantité « de tête »** : tout est enregistré et un responsable peut vérifier. Passez par la correction de réception ou l’inventaire.
