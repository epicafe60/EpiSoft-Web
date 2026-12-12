---
title: Saisir et régler une facture fournisseur
module: appros
roles: [APPROS]
routes: [/appros/factures, /appros/factures/nouvelle, /appros/factures/$id]
rules: [R-FAC-01, R-FAC-02, R-FAC-03, R-FAC-04, R-FAC-05]
related: [avoirs-fournisseurs, recevoir-une-commande, regles-et-controles-des-appros]
updated: 2026-12-12
---

## À quoi ça sert

Une facture fournisseur enregistre ce que l’association doit, avec la ventilation par taux de TVA, l’échéance et le document joint. Elle génère une écriture comptable en brouillon pour le trésorier, et son règlement en génère une seconde.

## Saisir une facture

1. Ouvrez [Factures](app:/appros/factures) puis « Nouvelle facture fournisseur » (ou [ici](app:/appros/factures/nouvelle)).
2. Choisissez le **fournisseur**, recopiez le **n° de pièce**, la **date** et l’**échéance** (calculée d’après le délai de paiement du fournisseur, modifiable).
3. **Ventilation par taux de TVA** : une ligne par taux (0, 2,1, 5,5, 10 ou 20 %), avec le HT et la TVA. L’écran indique la TVA attendue ; le total TTC se calcule.
4. Choisissez le **mode de paiement prévu** et cochez les **réceptions concernées** : l’écart entre le facturé et le reçu est alors affiché.
5. Joignez le document (PDF ou photo) à la facture enregistrée. « Facture enregistrée. » confirme.

## Régler une facture

Ouvrez la facture, renseignez la **date** et le **mode** du règlement, puis « Enregistrer le règlement ». Elle passe à « Réglée ». Le montant affiché est le net à payer, après avoirs imputés.

Le tableau [Échéancier](app:/appros/factures) (vue « Échéancier (à régler) ») classe les factures à régler par échéance, avec le total à régler. Un doublon probable est signalé : « Doublon probable : … ».

## Règles et contrôles

| Règle                                                                              | Pourquoi                                       | Ce que vous verrez                                                                                                                                                |
| ---------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N° de pièce obligatoire.                                                           | Retrouver la facture et détecter les doublons. | « N° de pièce requis. »                                                                                                                                           |
| Au moins une ligne de TVA (ou le total TTC si l’association n’est pas assujettie). | La comptabilité a besoin de la ventilation.    | « Ajoutez au moins une ligne de TVA (ou le total TTC hors régime assujetti). » ; « L’association est assujettie à la TVA : ventilez la facture par taux de TVA. » |
| La TVA de chaque ligne se calcule.                                                 | Cohérence HT, TVA, TTC.                        | « Ligne n : la TVA à … de … € HT doit valoir … € (à 2 centimes près), pas … € »                                                                                   |
| Un taux ne figure qu’une fois.                                                     | Une ligne par taux.                            | « Le taux de … figure deux fois : regroupez-le sur une seule ligne. »                                                                                             |
| 100 000 € au plus.                                                                 | Détecter une faute de frappe.                  | « Montant trop élevé pour une facture (100 000 € au plus) : vérifiez la saisie. »                                                                                 |
| L’échéance ne précède pas la facture ; le règlement non plus.                      | Cohérence des dates.                           | « L’échéance ne peut pas précéder la date de la facture. » ; « Le paiement ne peut pas précéder la facture. »                                                     |
| Une facture réglée ne se modifie plus.                                             | La comptabilité est déjà passée.               | « Une facture réglée n’est plus modifiable : annulez-la (avec un motif) puis saisissez-la de nouveau. »                                                           |
| Une facture annulée ne se modifie plus.                                            | Elle est hors comptes.                         | « Une facture annulée n’est plus modifiable. »                                                                                                                    |
| Une réception doit être du même fournisseur.                                       | Éviter les confusions.                         | « Réception d’un autre fournisseur. »                                                                                                                             |
| Espèces au-delà de 1 000 € refusées pour un paiement fournisseur.                  | Code monétaire et financier, article D112-3.   | « Un paiement en espèces ne peut dépasser 1000.00 € … »                                                                                                           |
