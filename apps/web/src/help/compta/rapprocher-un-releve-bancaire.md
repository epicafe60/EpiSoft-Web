---
title: Rapprocher un relevé bancaire
module: compta
roles: [COMPTA]
routes: [/compta/banque/$id]
rules: [R-CPT-09, R-CPT-13, R-CPT-14, R-CPT-12]
related:
  [
    importer-un-releve-bancaire,
    regles-d-affectation-bancaires,
    remises-en-banque-et-controle-bancaire,
    corriger-une-ecriture-validee,
    regles-et-controles-de-la-comptabilite,
  ]
order: 31
updated: 2026-12-12
---

## À quoi ça sert

**Rapprocher**, c’est dire pour chaque ligne du relevé de la banque à quelle écriture elle correspond. Quand toutes les lignes sont rapprochées et que l’**écart** est nul, le relevé peut être **clos** : il est alors vérifié, et ses lignes ne bougent plus.

Pour importer le relevé avant, voir [Importer un relevé bancaire](aide:importer-un-releve-bancaire). Ouvrez un relevé en cliquant sur son nom dans [Banque](app:/compta/banque).

## L’écran d’un relevé

En haut : le compte, la période, le solde d’« Ouverture », le solde de « Clôture » et l’« Écart » (vert quand il est nul, rouge sinon). L’écart est la différence entre la variation de solde du relevé et le total de ses lignes.

Le tableau liste les lignes : Date, Libellé (avec le détail sous le libellé), Montant (les entrées en vert), Affectation.

## Pas à pas

1. Pour chaque ligne « à rapprocher », la colonne **Affectation** propose une liste :
   - « — laisser de côté — » : on ne fait rien pour cette ligne maintenant.
   - **Écriture existante : … (date)** : une écriture déjà saisie sur le compte de la banque, de **même montant** et de date proche (à 5 jours près). La ligne est liée à cette écriture, rien n’est créé.
   - **Régler la facture … (fournisseur · pièce)** : pour une sortie d’argent égale au montant d’une facture fournisseur à payer. La facture est marquée réglée et son écriture de règlement est créée.
   - **Alimenter la cagnotte : Foyer n° …** : pour une entrée d’argent dont le libellé contient la **référence de virement** d’un foyer (au moins 6 caractères). La cagnotte du foyer est créditée et l’écriture « Virement cagnotte foyer n° … » (banque au débit, cagnotte 411000 au crédit) est créée.
   - **Règle : nom de la règle** : une règle d’affectation reconnaît la ligne ; une écriture entre la banque et le compte de la règle est créée (voir [Règles d’affectation](aide:regles-d-affectation-bancaires)).
   - **Autre compte…** : choisissez vous-même le « compte pour … » (« Choisir un compte… ») : une écriture entre la banque et ce compte est créée.
2. Quand **une seule** proposition existe, elle est présélectionnée ; quand il y en a plusieurs, rien n’est présélectionné et l’écran indique « N ligne(s) ont plusieurs propositions : choisissez-en une, elles ne sont pas présélectionnées. » Vérifiez toujours avant de valider.
3. Cliquez sur « Valider les rapprochements (N) ». Le message « N ligne(s) rapprochée(s). » s’affiche ; les lignes passent à « Rapprochée ».
4. Les écritures créées par le rapprochement sont des **brouillons** (journal BNQ, ou celui de la règle) : relisez-les et validez-les dans [Écritures](app:/compta/ecritures).
5. Quand toutes les lignes sont rapprochées et l’écart est nul, cliquez sur « Clore le relevé ». Tant que des lignes restent, l’écran dit « N ligne(s) à rapprocher. » et le bouton reste grisé.

Pour revenir en arrière sur une ligne d’un relevé **ouvert**, cliquez sur « Défaire » à côté de « Rapprochée ».

## Le lettrage

Le **lettrage** est un code (AA, AB, AC…) qui relie, sur le compte d’un fournisseur, la facture et son règlement. L’application le pose **toute seule** quand une facture est réglée (depuis la facture, ou par un rapprochement « Régler la facture ») : il n’y a pas d’écran de lettrage à manier. Le code figure dans le FEC.

## Règles et contrôles

| Règle                                                                                            | Pourquoi                                                  | Ce que vous verrez                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une ligne ne se rapproche qu’une fois.                                                           | On ne compte pas deux fois la même opération.             | « La ligne « … » est déjà rapprochée. »                                                                                                                                                                                      |
| Un relevé clos ne bouge plus.                                                                    | Il a été vérifié.                                         | « Ce relevé est clos. »                                                                                                                                                                                                      |
| Une écriture existante doit être sur le compte de la banque, au même montant, et libre.          | Sinon elle ne correspond pas.                             | « Cette ligne n’est pas sur le compte bancaire. », « Les montants ne correspondent pas. », « Cette écriture est déjà rapprochée. »                                                                                           |
| Le règlement d’une facture doit égaler ce qu’il reste à payer (les avoirs imputés sont déduits). | Le paiement doit solder la facture.                       | « Le montant de la facture ne correspond pas à la ligne bancaire. » ; « Cette facture est déjà réglée. » ; « Cette facture est annulée : elle ne se règle pas. »                                                             |
| Seul un virement reçu alimente une cagnotte.                                                     | Une sortie d’argent n’est pas un versement.               | « Seul un virement reçu peut alimenter une cagnotte. »                                                                                                                                                                       |
| Un compte doit être choisi quand il n’y a ni écriture, ni facture, ni foyer, ni règle.           | Il faut une contrepartie.                                 | « Choisissez un compte pour « … ». »                                                                                                                                                                                         |
| Pour clore, tout est rapproché et l’écart est nul.                                               | Un relevé clos doit être complet et juste.                | « N ligne(s) restent à rapprocher. » ; « Écart de 12.50 € entre le relevé et ses lignes. » ; « Ce relevé est déjà clos. »                                                                                                    |
| Défaire un rapprochement ne laisse rien derrière.                                                | Sinon l’opération serait comptée deux fois.               | Si l’écriture créée était un brouillon, elle est supprimée avec le rapprochement. Si elle est validée : « L’écriture « … » créée par ce rapprochement est validée : contre-passez-la d’abord, puis détachez la ligne. »      |
| Un virement qui a crédité une cagnotte reste rapproché.                                          | Un nouveau rapprochement le créditerait une seconde fois. | « Ce virement a crédité la cagnotte du foyer n° 12 : la ligne reste rapprochée, sinon un nouveau rapprochement le compterait deux fois. Pour le reporter sur un autre foyer, faites une correction sur les deux cagnottes. » |
| La clôture du relevé enregistre le rapprochement.                                                | On garde la trace de qui a rapproché et quand.            | Au moment de clore, un rapprochement « Rapprochement nom-du-fichier » est enregistré et rattaché aux lignes d’écriture.                                                                                                      |

## Si ça ne marche pas

- Une ligne n’a aucune proposition : choisissez « Autre compte… », ou créez une [règle d’affectation](aide:regles-d-affectation-bancaires) si ce type de ligne revient souvent.
- Une ligne a la mauvaise écriture et le relevé est clos : un relevé clos ne se rouvre pas ; contre-passez l’écriture ([voir comment](aide:corriger-une-ecriture-validee)) et passez une écriture rectificative.
- L’écart n’est pas nul alors que toutes les lignes sont rapprochées : les soldes d’ouverture ou de clôture saisis à l’import (CSV) sont probablement faux. Comparez-les au relevé papier.
