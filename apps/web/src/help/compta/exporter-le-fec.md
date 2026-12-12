---
title: Exporter le FEC
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-19, R-CPT-05, R-CPT-18]
related:
  [
    editions-comptables,
    cloturer-l-exercice,
    valider-et-retrouver-les-ecritures,
    regles-et-controles-de-la-comptabilite,
  ]
order: 51
updated: 2026-12-12
---

## À quoi ça sert

Le **FEC** (fichier des écritures comptables) est le fichier standard que l’administration fiscale, un expert-comptable ou un commissaire aux comptes peut demander : toutes les écritures **validées** d’un exercice, en 18 colonnes séparées par des tabulations, dans un fichier texte. L’application le produit à la demande et **vérifie d’abord** qu’il passerait le contrôle d’un vérificateur (article A47 A-1 du Livre des procédures fiscales, cité par le code de l’application).

## Pas à pas

1. Ouvrez [Éditions](app:/compta/editions) et choisissez l’**Exercice** dans la liste du haut. Le FEC est celui de l’exercice choisi.
2. En bas de l’écran, le bloc « Fichier des écritures comptables (FEC) » : cliquez sur « Exporter le FEC ».
3. Le navigateur télécharge un fichier nommé `SIRENFECAAAAMMJJ.txt` (le SIREN de l’association suivi de `FEC` et de la date de fin de l’exercice). Si le SIREN n’est pas renseigné, le fichier s’appelle `SIRENFEC…` (voir le tableau).

Chaque téléchargement du FEC est noté dans le journal d’audit (qui, quand, quel exercice). Un export refusé par le contrôle n’est pas noté.

## Le contrôle avant export

Le FEC n’est produit que s’il ne contient **aucune erreur**. Les erreurs bloquent l’export ; les avertissements sont seulement signalés. Pour un exercice **clôturé**, le contrôle est affiché à l’écran [Clôture](app:/compta/cloture), sous « Contrôle du FEC : conforme » ou « Contrôle du FEC : anomalies à corriger ». Si l’export est bloqué, le navigateur affiche le message de refus (au lieu de télécharger le fichier) :

« Le FEC ne peut pas être produit : … (et N autre(s) anomalie(s) : voir le contrôle du FEC) »

## Règles et contrôles

| Règle                                                         | Gravité       | Ce que vous verrez                                                                                                                  |
| ------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Toutes les écritures sont validées (donc numérotées).         | Erreur        | « Écriture « Caisse du 02/12/2026 » du 02/12/2026 non validée : elle n’a pas de numéro. »                                           |
| Chaque écriture est équilibrée et a deux lignes au moins.     | Erreur        | « Écriture VTE n° 12 (02/12/2026) déséquilibrée : débit 100.00, crédit 90.00. »                                                     |
| Le total des débits égale le total des crédits.               | Erreur        | « Le total des débits (…) diffère du total des crédits (…). »                                                                       |
| La numérotation de chaque journal est continue, sans doublon. | Erreur        | « Journal VTE : la numérotation saute de 5 à 8 (2 numéros manquants). » ; « Journal VTE : le numéro 5 est utilisé plusieurs fois. » |
| Les dates sont dans l’exercice.                               | Erreur        | « Écriture VTE n° 12 datée du 05/01/2027, hors de l’exercice (01/01/2026 au 31/12/2026). »                                          |
| L’écriture et ses lignes ont un libellé.                      | Erreur        | « Écriture VTE n° 12 : libellé manquant. »                                                                                          |
| Aucune ligne n’est à la fois au débit et au crédit.           | Erreur        | « Écriture VTE n° 12 : une ligne est à la fois au débit et au crédit. »                                                             |
| Le SIREN de l’association est renseigné.                      | Avertissement | « Le SIREN n’est pas renseigné (Paramètres › Association) : le fichier doit être nommé SIRENFECAAAAMMJJ.txt. »                      |
| Une écriture n’est pas validée avant sa date.                 | Avertissement | « Écriture VTE n° 12 validée (01/12/2026) avant sa date (05/12/2026). »                                                             |
| Les numéros suivent l’ordre des dates dans chaque journal.    | Avertissement | « Journal VTE : des écritures ne suivent pas l’ordre chronologique de leur numéro. »                                                |
| Chaque écriture a une référence de pièce.                     | Avertissement | « Écriture VTE n° 12 sans référence de pièce : le numéro d’écriture est repris. »                                                   |

## Que faire des anomalies

- **Écriture non validée** : validez-la, ou supprimez-la si c’est un brouillon inutile ([Valider et retrouver les écritures](aide:valider-et-retrouver-les-ecritures)).
- **Numérotation, dates, équilibre** : une écriture validée ne se modifie pas ; ces anomalies ne devraient pas se produire dans l’application. Si l’une apparaît, ne tentez pas de la contourner : notez le message exact et signalez-le à l’administrateur.
- **SIREN** : à renseigner dans « Paramètres › Association » (l’avertissement l’indique) ; sans lui le fichier est nommé `SIRENFEC…` au lieu du numéro.

## Si ça ne marche pas

- « Exercice introuvable. » : l’exercice choisi n’existe plus ; rechoisissez-le dans la liste.
- Le FEC d’un exercice en cours est possible, mais les brouillons le bloquent : validez-les d’abord.
