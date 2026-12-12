---
title: Clôturer l’exercice
module: compta
roles: [COMPTA]
routes: [/compta/cloture]
rules: [R-CPT-18, R-CPT-03, R-CPT-05, R-CPT-19]
related:
  [
    valider-et-retrouver-les-ecritures,
    rapprocher-un-releve-bancaire,
    exporter-le-fec,
    stock-pertes-et-valorisation,
    plan-comptable-journaux-et-exercices,
    regles-et-controles-de-la-comptabilite,
  ]
order: 60
updated: 2026-12-12
---

## À quoi ça sert

À la fin de l’exercice, on **clôture** les comptes : on vérifie que tout est en ordre, on inscrit la valeur du stock, on calcule le **résultat** (excédent ou déficit), on reporte les soldes sur l’exercice suivant (les **à-nouveaux**) et on **verrouille** l’exercice. L’assemblée générale approuve ensuite les comptes ; l’application enregistre cette **approbation**, après laquelle l’exercice ne peut plus jamais être rouvert.

La clôture est guidée : [Clôture](app:/compta/cloture).

## Avant de clôturer

L’écran affiche une liste de contrôles. Une croix rouge **bloque** la clôture, un triangle orange est un simple avertissement.

| Contrôle           | Gravité       | Message quand c’est bon                                | Message quand il faut agir                                            |
| ------------------ | ------------- | ------------------------------------------------------ | --------------------------------------------------------------------- |
| Écritures          | Bloquant      | « Toutes les écritures sont validées. »                | « 3 écriture(s) en brouillon : validez-les ou supprimez-les. »        |
| Banque             | Bloquant      | « Les relevés bancaires sont rapprochés. »             | « 4 ligne(s) bancaire(s) à rapprocher, 1 relevé(s) non clos. »        |
| Balance            | Bloquant      | « La balance est équilibrée. »                         | « La balance est déséquilibrée de 12.50 €. »                          |
| Exercice précédent | Bloquant      | « L’exercice précédent est clôturé. »                  | « L’exercice Exercice 2025 doit être clôturé d’abord. »               |
| Bilan d’ouverture  | Avertissement | « Le compte de bilan d’ouverture (890000) est soldé. » | « Le compte 890000 n’est pas soldé (… €) : vérifiez les à-nouveaux. » |

Pour y arriver : [validez les brouillons](aide:valider-et-retrouver-les-ecritures), [rapprochez et clôturez les relevés](aide:rapprocher-un-releve-bancaire) (toutes les lignes de l’exercice, tous les relevés dont la fin tombe dans l’exercice).

## Pas à pas

1. Choisissez l’**Exercice à clôturer** (l’exercice ouvert le plus récent est proposé).
2. Lisez les contrôles. Corrigez ce qui est bloquant ; la liste se met à jour.
3. Le bloc du stock indique « Stock en comptabilité : … · valorisé d’après les mouvements : … ». Si l’inventaire valorisé est différent de cette valorisation, tapez la « Valeur du stock à retenir (facultatif) ». Laissez vide pour utiliser la valorisation du stock au dernier jour de l’exercice (voir [Stock, pertes et valorisation](aide:stock-pertes-et-valorisation)).
4. Cochez « Je confirme la clôture de … ».
5. Cliquez sur « Clôturer l’exercice ». Le bouton n’est actif que si aucun contrôle bloquant ne reste et que la case est cochée.

Ce que fait la clôture, en une seule opération (tout est enregistré ou rien) :

1. une écriture **Variation de stock** (journal OD, datée du dernier jour de l’exercice) qui amène le compte de stock (370000) à la valeur retenue ;
2. une écriture **Affectation du résultat** (journal OD, même date) qui solde les comptes de charges (classe 6) et de produits (classe 7) vers 120000 (excédent) ou 129000 (déficit) ;
3. le **verrouillage** de l’exercice ;
4. la création de l’exercice suivant s’il n’existe pas, puis une écriture **À-nouveaux** (journal RAN, datée du **premier jour** du nouvel exercice) qui reporte les soldes des comptes de bilan (classes 1 à 5).

Toutes ces écritures sont validées aussitôt. L’exercice passe à « Clôturé ».

## Après la clôture

### Les soldes d’ouverture

En bas de l’écran, la carte « Soldes d’ouverture » compare les à-nouveaux de l’exercice choisi à la clôture de l’exercice précédent, compte par compte : « À-nouveaux conformes » ou « N écart(s) », avec le détail (« Clôture », « Ouverture », « Écart »). Si l’exercice précédent n’est pas encore clôturé, la mention « (exercice précédent non clôturé) » est ajoutée.

### Le contrôle du FEC

Pour un exercice clôturé, l’écran affiche « Contrôle du FEC : conforme » ou « anomalies à corriger », avec la liste. Voir [Exporter le FEC](aide:exporter-le-fec).

### L’approbation des comptes par l’assemblée générale

Une fois l’assemblée tenue :

1. Renseignez la « Date de l’assemblée » et la « Référence du procès-verbal » (3 caractères au moins).
2. Cliquez sur « Enregistrer l’approbation ». L’application demande « Approuver les comptes de … ? » (« L’exercice ne pourra plus jamais être rouvert. Cette action est définitive. »).
3. Le message « Comptes approuvés par l’assemblée générale du … (référence). L’exercice est définitif : il ne peut plus être rouvert, les corrections se passent dans l’exercice en cours. » remplace le formulaire.

### Rouvrir un exercice (administrateur)

Exceptionnel, réservé à l’**administrateur**, **avant** l’approbation des comptes. Saisissez le « Motif de la réouverture » (5 caractères au moins) et cliquez sur « Rouvrir l’exercice » (confirmation : « Les écritures de clôture (variation de stock, résultat, à-nouveaux) seront supprimées. »). La réouverture supprime ces écritures de clôture, remet les numéros comme avant, et rouvre l’exercice. Elle est tracée au journal d’audit, avec le motif. Un exercice approuvé ne se rouvre jamais (article L123-22 du Code de commerce, cité par le code de l’application : les corrections se font dans l’exercice en cours).

## Règles et contrôles

| Règle                                                                  | Pourquoi                                               | Ce que vous verrez                                                                                                                                                                         |
| ---------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Il ne reste aucun contrôle bloquant.                                   | Une clôture doit partir de comptes complets et justes. | Le bouton « Clôturer l’exercice » est grisé ; à la demande, le premier contrôle en défaut est cité en erreur (par exemple « 3 écriture(s) en brouillon : validez-les ou supprimez-les. »). |
| Un exercice ne se clôture qu’une fois.                                 | Il est déjà verrouillé.                                | « Cet exercice est déjà clôturé. »                                                                                                                                                         |
| Les exercices se clôturent dans l’ordre.                               | Les à-nouveaux dépendent de l’exercice d’avant.        | « L’exercice Exercice 2025 doit être clôturé d’abord. »                                                                                                                                    |
| Seul un exercice clôturé s’approuve ; une seule fois.                  | L’approbation vient après la clôture.                  | « Seul un exercice clôturé peut être approuvé par l’assemblée générale. » ; « Les comptes de cet exercice sont déjà approuvés. »                                                           |
| L’assemblée se tient après la fin de l’exercice.                       | On approuve des comptes terminés.                      | « L’assemblée générale se tient après la fin de l’exercice. »                                                                                                                              |
| La référence du procès-verbal est obligatoire.                         | C’est la preuve de l’approbation.                      | « Référence du procès-verbal requise. »                                                                                                                                                    |
| Un exercice approuvé ne se rouvre pas.                                 | Il est inaltérable.                                    | « Les comptes de l’exercice … ont été approuvés par l’assemblée générale : il ne peut plus être rouvert. Passez les corrections dans l’exercice en cours. »                                |
| Seul le dernier exercice clôturé se rouvre.                            | Sinon les à-nouveaux suivants seraient faux.           | « Seul le dernier exercice clôturé peut être rouvert : … est clôturé après celui-ci. »                                                                                                     |
| L’exercice suivant ne doit contenir aucune écriture (hors à-nouveaux). | Les rouvrir changerait les à-nouveaux déjà utilisés.   | « L’exercice suivant contient déjà des écritures : rouvrez-le d’abord. »                                                                                                                   |
| Un exercice qui n’est pas clôturé ne se rouvre pas.                    |                                                        | « Cet exercice n’est pas clôturé. »                                                                                                                                                        |
| Le motif de réouverture est obligatoire.                               | Pour la traçabilité.                                   | Le bouton reste grisé tant que le motif a moins de 5 caractères.                                                                                                                           |

## Si ça ne marche pas

- « … écriture(s) en brouillon » : ouvrez [Écritures](app:/compta/ecritures), filtrez sur « Brouillons », puis validez ou supprimez.
- « … ligne(s) bancaire(s) à rapprocher » : allez dans [Banque](app:/compta/banque) et terminez les rapprochements, puis clôturez chaque relevé.
- Vous avez clôturé trop tôt : seul un administrateur peut rouvrir, et seulement avant l’approbation des comptes.
