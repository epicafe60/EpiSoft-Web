---
title: Avoirs fournisseurs
module: appros
roles: [APPROS]
routes: [/appros/avoirs]
related: [factures-fournisseurs]
updated: 2026-12-12
---

## À quoi ça sert

Un avoir est un montant que le fournisseur nous doit (remise, retour de marchandise, erreur de facturation). On le saisit, puis on l’**impute** sur une facture à régler : le net à payer baisse d’autant.

## Pas à pas

1. Ouvrez [Avoirs](app:/appros/avoirs) puis « Saisir un avoir ».
2. Choisissez le **fournisseur**, éventuellement la **facture concernée** (ou « Sans facture (remise, retour) »), recopiez le **n° de pièce** et la **date**.
3. Recopiez le HT, la TVA et le TTC tels qu’ils figurent sur l’avoir du fournisseur (le TTC est le montant qu’il nous crédite).
4. Pour l’**imputer**, ouvrez l’avoir, « Imputer l’avoir… », choisissez la **facture à régler** et le **montant imputé**.
5. Pour **annuler** un avoir, un **motif** est obligatoire : il est conservé au journal d’audit.

## Règles et contrôles

| Règle                                                                         | Message                                                                                                                       |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Un avoir ne dépasse pas ce qui reste de la facture.                           | « L’avoir (… €) dépasse ce qui reste de la facture (… €). » ; « Cette facture est déjà entièrement couverte par des avoirs. » |
| La date de l’avoir ne précède pas celle de la facture.                        | « La date de l’avoir ne peut pas précéder celle de la facture. »                                                              |
| L’avoir et la facture sont du même fournisseur.                               | « L’avoir et la facture sont de deux fournisseurs différents. »                                                               |
| On n’impute pas sur une facture annulée ou déjà réglée.                       | « Cette facture est annulée. » ; « Cette facture est déjà réglée : on n’y impute plus d’avoir. »                              |
| Un avoir imputé ne s’annule pas directement.                                  | « Cet avoir est imputé sur une facture : retirez d’abord l’imputation. »                                                      |
| Retirer une imputation sur une facture réglée demande d’annuler le règlement. | « La facture est réglée : annulez d’abord son règlement pour retirer cette imputation. »                                      |
