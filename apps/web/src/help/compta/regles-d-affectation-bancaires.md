---
title: Les règles d’affectation bancaires
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-13, R-CPT-14, R-CPT-09]
related:
  [
    rapprocher-un-releve-bancaire,
    importer-un-releve-bancaire,
    regles-et-controles-de-la-comptabilite,
  ]
order: 32
updated: 2026-12-12
---

## À quoi ça sert

Beaucoup de lignes de relevé reviennent à l’identique (frais de tenue de compte, abonnement, cotisation d’un organisme…). Plutôt que de choisir chaque fois le compte, vous créez une **règle d’affectation** : « quand le libellé contient tel mot, proposer tel compte ». Lors du [rapprochement](aide:rapprocher-un-releve-bancaire), la ligne reconnue se voit proposer « Règle : nom de la règle ».

Les règles se gèrent dans [Banque](app:/compta/banque), onglet « Règles d’affectation ». Une règle ne fait rien toute seule : elle **propose**, et c’est vous qui validez le rapprochement.

## Créer une règle

1. Cliquez sur « Nouvelle règle ».
2. Remplissez la fenêtre :
   - **Nom** : pour vous y retrouver.
   - **Type de motif** : « Contient », « Commence par » (début du libellé) ou « Expression régulière » (pour les utilisateurs avancés). La comparaison ignore les majuscules et les accents.
   - **Priorité** : un nombre à partir de 1. **La première règle, par priorité croissante, dont le motif correspond propose l’écriture.**
   - **Motif** : le texte à chercher dans le libellé (et le détail) de la ligne.
   - **Sens** : « Tous », « Encaissement » (argent reçu) ou « Paiement » (argent sorti).
   - **Montant min.** et **Montant max.** : facultatifs, sur le montant sans signe.
   - Soit la case « Virement d’un foyer : alimenter sa cagnotte » (le compte n’est alors pas demandé ; le virement d’un foyer est de toute façon reconnu par sa référence, voir le tableau plus bas), soit un **Compte de contrepartie** (le compte qui reçoit l’autre côté de l’écriture).
   - **Journal** : par défaut « Banque (BNQ) ». **Mode** : le mode de règlement de l’écriture.
   - **Libellé de l’écriture** : modèle avec les variables `{libelle}`, `{date}` et `{montant}` ; vide = le libellé de la ligne.
   - Case « Règle active ».
3. « Tester sur l’historique » dit combien de lignes déjà importées auraient été reconnues : « N opération(s) sur M correspondent. » avec les cinq premières. Utile avant d’enregistrer.
4. « Enregistrer ».

« Modifier » rouvre la règle ; « Supprimer » demande « Supprimer cette règle ? » (« La règle « … » ne classera plus les lignes bancaires. »). Supprimer une règle ne défait rien de ce qui a déjà été rapproché.

## Les règles suggérées

Quand vous avez rapproché **au moins 3 fois** à la main, vers le même compte, des lignes dont les deux premiers mots du libellé sont les mêmes (et dans le même sens), l’application affiche un encadré « Règles suggérées » : « « motif » (entrée ou sortie) → compte · N affectations manuelles, par ex. … ». « Créer la règle » ouvre la fenêtre préremplie : vérifiez puis enregistrez. Aucune règle suggérée n’apparaît si les mêmes mots ont déjà mené à des comptes différents, ou si une règle existante couvre déjà ces lignes.

## Règles et contrôles

| Règle                                                            | Pourquoi                                                               | Ce que vous verrez                                                                                                            |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Un motif est obligatoire.                                        | Sans motif la règle reconnaîtrait tout.                                | « Motif requis. »                                                                                                             |
| Une expression régulière doit être valide.                       | Sinon elle ne peut pas être appliquée.                                 | « Expression invalide : … »                                                                                                   |
| Une règle indique où va l’écriture.                              | Il faut une contrepartie.                                              | « Indiquez un compte de contrepartie, un fournisseur ou le rapprochement des foyers. »                                        |
| Seules les règles actives s’appliquent.                          | Une règle désactivée est ignorée (elle apparaît grisée dans la liste). | Pas de proposition « Règle : … ».                                                                                             |
| Le virement d’un foyer est reconnu par sa référence de virement. | C’est ainsi que la cagnotte est créditée au bon foyer.                 | Proposition « Alimenter la cagnotte : Foyer n° … » (la référence doit avoir au moins 6 caractères et désigner un seul foyer). |

## Si ça ne marche pas

- Votre règle ne propose rien : testez-la (« Tester sur l’historique »), vérifiez qu’elle est active, que le « Sens » et les montants min/max conviennent et qu’aucune règle de priorité plus basse (nombre plus petit) ne capte la ligne avant elle.
- Votre règle propose le mauvais compte : modifiez-la, ou donnez une priorité plus petite à la règle plus précise.
