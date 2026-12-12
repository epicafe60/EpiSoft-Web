---
title: Importer un relevé bancaire
module: compta
roles: [COMPTA]
routes: [/compta/banque]
rules: [R-CPT-12, R-CPT-15, R-CPT-11]
related:
  [
    rapprocher-un-releve-bancaire,
    regles-d-affectation-bancaires,
    remises-en-banque-et-controle-bancaire,
    regles-et-controles-de-la-comptabilite,
  ]
order: 30
updated: 2026-12-12
---

## À quoi ça sert

Le relevé de la banque (le fichier que vous téléchargez sur le site de la banque) sert à vérifier que la comptabilité correspond à l’argent réellement passé par le compte. On l’**importe** ici, puis on le [rapproche](aide:rapprocher-un-releve-bancaire), ligne par ligne, avec les écritures.

L’écran [Banque](app:/compta/banque) a cinq boutons d’onglet : « Relevés », « Règles d’affectation », « Remises en banque », « Contrôle » et « Comptes bancaires ». Cet article décrit « Relevés » et « Comptes bancaires » ; les autres ont leur article : [règles d’affectation](aide:regles-d-affectation-bancaires), [remises en banque et contrôle](aide:remises-en-banque-et-controle-bancaire).

## Avant le premier import : déclarer le compte bancaire

Tant qu’aucun compte bancaire n’est déclaré, l’écran affiche « Déclarez d’abord un compte bancaire (onglet « Comptes bancaires »). »

1. Onglet « Comptes bancaires ».
2. Renseignez « Nom », « IBAN » (facultatif) et « Compte comptable » : un compte du plan dont le numéro commence par **512** (le compte de la banque).
3. Cliquez sur « Ajouter ».

## Importer un relevé

1. Onglet « Relevés ». Choisissez le « Compte bancaire ».
2. Cliquez sur « Importer un relevé (OFX, CSV, CAMT) » et choisissez le fichier (extensions acceptées : .ofx, .qfx, .csv, .xml, .txt ; taille maximale 10 Mo).
3. Pour un fichier **CSV**, qui ne porte pas toujours les soldes, renseignez « Solde d’ouverture » et « Solde de clôture » (champs « CSV seulement ») : ceux du relevé papier ou du site de la banque. Si vous renseignez les deux, ce sont eux qui comptent. Sinon l’application prend les soldes que le fichier contient (OFX, CAMT) et déduit l’autre solde des opérations.
4. Le résultat s’affiche : « N opération(s) importée(s), M déjà connue(s). » avec un lien « Ouvrir le relevé ».

Le CSV doit avoir une ligne d’en-tête avec une colonne de date, une de libellé et soit une colonne de montant (signé : négatif pour une sortie), soit deux colonnes débit et crédit. Les noms de colonnes reconnus sont, par exemple, « Date », « Date opération », « Libellé », « Description », « Montant », « Débit », « Crédit », « Détail ».

## Les relevés importés

Le tableau liste, pour chaque relevé : son nom de fichier (cliquez pour l’ouvrir), la période, le nombre de lignes « Rapprochées » (par exemple 12 / 15), l’**écart** (en rouge quand il n’est pas nul) et l’état « Ouvert » ou « Clos ». L’écart est la différence entre la variation de solde du relevé (clôture moins ouverture) et la somme de ses lignes : il vaut zéro quand le relevé est complet.

## Règles et contrôles

| Règle                                                                                                                         | Pourquoi                                                                 | Ce que vous verrez                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Une opération déjà importée n’est pas importée deux fois (même identifiant de transaction, ou même date + montant + libellé). | Importer deux relevés qui se chevauchent ne doit pas doubler les lignes. | « 0 opération(s) importée(s), 12 déjà connue(s). »                                                                                                                                                                                                                            |
| Le même fichier ne s’importe pas deux fois.                                                                                   | Même raison.                                                             | Aucun nouveau relevé ; toutes les opérations sont comptées comme « déjà connue(s) ».                                                                                                                                                                                          |
| Le fichier doit être lisible et contenir des opérations.                                                                      | Un fichier vide ou d’un autre format ne produit rien.                    | « Ce fichier n’est pas un relevé OFX. », « Ce fichier n’est pas un relevé CAMT.053. », « Fichier CSV vide. », « Colonnes attendues : date, libellé et montant (ou débit et crédit). », « Ligne 5 illisible (date ou montant). », « Le fichier ne contient aucune opération. » |
| Les soldes d’ouverture et de clôture doivent être connus.                                                                     | Sans eux, l’écart ne peut pas être calculé.                              | « Ce format ne porte pas les soldes : indiquez le solde d’ouverture et de clôture. »                                                                                                                                                                                          |
| Le compte bancaire doit exister.                                                                                              | Chaque relevé appartient à un compte.                                    | « Compte bancaire inconnu. »                                                                                                                                                                                                                                                  |

L’import est conservé : nom du fichier, date, personne qui l’a fait (visible dans le journal d’audit).

## Si ça ne marche pas

- Le bouton d’import est grisé : aucun compte bancaire n’est choisi ou déclaré.
- Les accents sont illisibles : le fichier est lu en UTF-8, et en Windows-1252 s’il n’est pas valide en UTF-8 ; si le problème persiste, réenregistrez-le depuis le site de la banque.
- Le CSV est refusé : ouvrez-le dans un tableur et vérifiez les titres de colonnes (voir ci-dessus).
