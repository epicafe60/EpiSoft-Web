---
title: Remises en banque et contrôle bancaire
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-11, R-CPT-15]
related:
  [
    importer-un-releve-bancaire,
    rapprocher-un-releve-bancaire,
    cloturer-la-caisse,
    regles-et-controles-de-la-comptabilite,
  ]
order: 33
updated: 2026-12-12
---

## À quoi ça sert

Deux outils de l’écran [Banque](app:/compta/banque) :

- **Remises en banque** : quand vous portez à la banque les espèces ou les chèques retirés du tiroir de la caisse, vous l’enregistrez ici. L’application prépare l’écriture : l’argent sort de la caisse (ou des chèques à encaisser) et entre dans le compte de la banque.
- **Contrôle** : compare ce que la comptabilité dit du compte bancaire avec le dernier relevé clos.

## Enregistrer une remise

1. Onglet « Remises en banque ».
2. Remplissez : « Date » (aujourd’hui par défaut), « Nature » (« Chèques » ou « Espèces »), « Montant », « Compte bancaire » et, si vous voulez, « Commentaire ».
3. Cliquez sur « Enregistrer la remise ».

L’application crée un **brouillon** d’écriture dans le journal BNQ :

- espèces : la banque (compte 512) au débit, la caisse (531000) au crédit, libellé « Remise d’espèces en banque » ;
- chèques : la banque au débit, les chèques à l’encaissement (511200) au crédit, libellé « Remise de chèque(s) en banque ».

Relisez-la et validez-la dans [Écritures](app:/compta/ecritures). La liste en dessous reprend les remises faites (date, nature, commentaire, montant). Le dépôt retiré du tiroir se note aussi à la [clôture de la caisse](aide:cloturer-la-caisse). Lors du rapprochement, la ligne d’entrée d’argent du relevé peut se lier à l’écriture de la remise (proposition « Écriture existante », même montant, à 5 jours près).

## Le contrôle bancaire

1. Onglet « Contrôle ».
2. Choisissez le « Compte bancaire » et « À la date du ».
3. Lisez :
   - « Solde du compte en comptabilité » : le solde du compte de la banque dans les écritures, brouillons compris, jusqu’à cette date ;
   - « Dernier relevé clos » (avec sa date) : le solde de clôture du dernier relevé clos jusqu’à cette date ;
   - « Écritures non encore rapprochées (N) » : le total des écritures sur le compte de la banque qu’aucune ligne de relevé n’explique encore ;
   - « Écart » : le solde en comptabilité, moins les écritures non rapprochées, moins le solde du relevé.

« Un écart nul signifie que la comptabilité et le dernier relevé clos concordent, une fois les opérations en attente de rapprochement mises de côté. » S’il n’y a aucun relevé clos, le relevé et l’écart affichent « — ».

## Règles et contrôles

| Règle                                                                                                                                                                                       | Pourquoi                                   | Ce que vous verrez                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Une remise crée une écriture équilibrée entre la banque et la caisse (ou les chèques).                                                                                                      | La comptabilité suit l’argent.             | Un brouillon dans le journal BNQ, avec la mention « Remise » dans la liste des écritures. |
| Le compte bancaire doit exister.                                                                                                                                                            | La remise est faite sur un compte déclaré. | « Compte bancaire inconnu. »                                                              |
| La date doit tomber dans un exercice ouvert (un exercice de l’année civile est créé automatiquement s’il manque, tant que la date est dans l’année en cours, la précédente ou la suivante). | L’écriture appartient à un exercice.       | « L’exercice … est clôturé. » ou « Aucun exercice ne couvre le … »                        |

## Si ça ne marche pas

- « Enregistrer la remise » est grisé : le montant ou le compte bancaire manque.
- Écart au contrôle : des écritures de la banque sont peut-être restées en brouillon ou sans relevé ; ouvrez [le relevé concerné](app:/compta/banque) et regardez les lignes « à rapprocher ».
