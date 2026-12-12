---
title: Corriger une écriture validée
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-05]
related:
  [
    saisir-une-ecriture,
    valider-et-retrouver-les-ecritures,
    regles-et-controles-de-la-comptabilite,
    que-faire-si-comptabilite,
  ]
order: 12
updated: 2026-12-12
---

## À quoi ça sert

Une écriture validée ne peut plus être modifiée ni supprimée. Pour corriger une erreur, on **contre-passe** : l’application crée une écriture **inverse** (les débits deviennent des crédits et inversement), validée aussitôt, qui annule l’originale. Vous saisissez ensuite, si besoin, la bonne écriture. Ainsi l’historique reste complet.

## Pas à pas

1. Ouvrez l’écriture validée dans [Écritures](app:/compta/ecritures).
2. Cliquez sur « Contre-passer ».
3. Dans la fenêtre « Contre-passer l’écriture » (« Une écriture inverse, validée aussitôt, annule l’originale. Elle ne peut être faite qu’une fois. »), choisissez la « Date de la contre-passation » (aujourd’hui par défaut) puis cliquez sur « Contre-passer ».
4. L’écriture inverse s’ouvre. Son libellé est « Contre-passation : » suivi du libellé d’origine. Sur l’écriture d’origine, un lien « Contre-passée → » mène à l’écriture inverse.
5. Saisissez la bonne écriture avec « Nouvelle écriture » (ou « Dupliquer » l’écriture d’origine, qui crée un brouillon avec les mêmes lignes à corriger).

## Règles et contrôles

| Règle                                                                   | Pourquoi                                                              | Ce que vous verrez                                                                                                          |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Seule une écriture validée se contre-passe.                             | Un brouillon, lui, se modifie ou se supprime.                         | « Seule une écriture validée se contre-passe : modifiez ou supprimez un brouillon. »                                        |
| Une seule contre-passation par écriture.                                | Deux écritures inverses annuleraient deux fois.                       | « Cette écriture a déjà été contre-passée. » ; le bouton n’est plus proposé.                                                |
| La date de la contre-passation doit tomber dans un exercice **ouvert**. | Un exercice clôturé est verrouillé.                                   | « L’exercice Exercice 2025 est clôturé. » ou « Aucun exercice ne couvre le … ». Choisissez une date de l’exercice en cours. |
| Une écriture de contre-passation n’est pas elle-même contre-passée.     | Le bouton n’est pas proposé sur une écriture qui en annule une autre. | Pas de bouton « Contre-passer ».                                                                                            |

## Cas particuliers

- **Écriture venue du rapprochement bancaire** : pour défaire un rapprochement dont l’écriture est déjà validée, contre-passez d’abord l’écriture, puis revenez sur le relevé. Voir [Rapprocher un relevé](aide:rapprocher-un-releve-bancaire).
- **Exercice clôturé** : une écriture d’un exercice clôturé se corrige dans l’exercice en cours. Si les comptes ont été approuvés par l’assemblée générale, l’exercice ne peut plus jamais être rouvert (voir [Clôturer l’exercice](aide:cloturer-l-exercice)).

## Si ça ne marche pas

Si le message est « L’exercice … est clôturé. », choisissez une date dans l’exercice en cours. Pour tout autre refus, notez le message exact et reportez-vous à [Que faire si… (comptabilité)](aide:que-faire-si-comptabilite).
