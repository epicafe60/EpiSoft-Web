---
title: Propositions d’écritures
module: compta
roles: [COMPTA]
routes: [/compta/propositions]
rules: [R-CPT-08, R-CPT-05]
related:
  [
    valider-et-retrouver-les-ecritures,
    saisir-une-ecriture,
    cloturer-la-caisse,
    regles-et-controles-de-la-comptabilite,
  ]
order: 40
updated: 2026-12-12
---

## À quoi ça sert

À la clôture de chaque caisse, l’application crée déjà un **brouillon d’écriture de ventes** pour la session (journal VTE, libellé « Caisse du JJ/MM/AAAA »). Vous le retrouvez dans [Écritures](app:/compta/ecritures). L’écran [Propositions](app:/compta/propositions) sert pour les **sessions de caisse clôturées qu’aucune écriture ne couvre** : celles dont l’écriture n’a pas pu être créée à la clôture, et les sessions reprises de l’ancien logiciel (pour lesquelles aucune écriture n’est créée à la clôture). Il les regroupe par semaine (ou par jour) et prépare, pour chaque période, une écriture de ventes que vous relisez avant de la valider. **Rien n’est validé automatiquement.**

## D’où viennent les chiffres

Pour chaque période, l’application additionne les sessions concernées :

- les ventes **par mode de règlement** (espèces, chèques, cartes, cagnotte, virements) : ces montants sont au **débit** (compte de caisse, des chèques, des cartes, de la cagnotte 411000…) ;
- les recettes **par compte** : ventes de marchandises (707000 ou le compte propre au produit), adhésions (756000), dons (754000), au **crédit**, hors TVA quand l’association est assujettie ;
- la **TVA collectée**, une ligne par taux, au crédit ;
- les **versements de cagnotte** pris à la caisse, par mode (caisse ou chèques ou cartes au débit, cagnotte 411000 au crédit) ;
- l’**écart de caisse** : un manquant va au compte 658000, un excédent au compte 758000.

Si les chiffres des tickets repris de l’ancien logiciel ne tombent pas juste au centime, l’application ajoute une ligne « Ajustement ventes (écarts de reprise et d’arrondi) » sur le compte de ventes, pour que l’écriture soit équilibrée, et le tableau l’indique (« dont ajustement … (tickets repris incohérents) »).

## Pas à pas

1. Choisissez la période :
   - « À partir du » : par défaut, le lendemain de la dernière écriture de ventes saisie hors de cet écran (le texte d’aide l’indique : « Par défaut : …, lendemain de la dernière écriture de ventes saisie. ») ; à défaut, le jour de la première session non comptabilisée ;
   - « Jusqu’au » : aujourd’hui par défaut ;
   - « Regroupement » : « Par semaine » ou « Par jour de caisse » ;
   - « Rétablir les dates par défaut » annule vos choix de dates.
2. Le tableau liste les périodes : « Période » (avec la date de l’écriture : le dernier jour de caisse de la période), « Sessions », « Total » et « État ». « Voir les lignes » détaille l’écriture proposée (compte, libellé, débit, crédit).
3. Les périodes à faire sont cochées. Décochez celles que vous voulez laisser.
4. Cliquez sur « Générer les brouillons (N) ». Le message donne le résultat : « N brouillon(s) créé(s), M mis à jour, K ignoré(s). » avec le lien « Voir les écritures ».
5. Relisez et validez les brouillons dans [Écritures](app:/compta/ecritures).

## Les états d’une période

| État                      | Ce que ça veut dire                                                       | Ce que vous pouvez faire                                                                                                               |
| ------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| À générer                 | Aucune écriture n’existe pour cette période.                              | Cochez et générez.                                                                                                                     |
| À jour                    | Une écriture existe et ses montants sont identiques à ceux d’aujourd’hui. | Rien.                                                                                                                                  |
| Brouillon à mettre à jour | Une écriture en brouillon existe, mais des ventes ont changé depuis.      | Cochez et générez : le brouillon est remplacé par les nouveaux chiffres. L’écriture actuelle est rappelée (« écriture actuelle : … »). |
| Validée, différente       | L’écriture est validée mais ne correspond plus aux ventes.                | « Écriture validée : contre-passez-la pour la regénérer. » Voir [Corriger une écriture validée](aide:corriger-une-ecriture-validee).   |

## Règles et contrôles

| Règle                                                                                                      | Pourquoi                                                   | Ce que vous verrez                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seuls des brouillons sont créés ou remplacés ; une écriture validée n’est jamais touchée.                  | Une écriture validée fait foi.                             | L’état « Validée, différente » et sa consigne, sans case à cocher.                                                                                          |
| Attention aux doublons avec une comptabilité tenue ailleurs ou saisie à la main.                           | Compter deux fois les mêmes ventes fausserait le résultat. | « N écriture(s) de ventes déjà saisie(s) (ancienne comptabilité ou saisie manuelle) se trouvent entre ces dates : vérifiez pour ne pas compter deux fois. » |
| Une proposition qui a changé entre-temps ne se génère pas.                                                 | Vous ne devez valider que ce que vous avez vu.             | « Une proposition a changé : recalculez puis recommencez. »                                                                                                 |
| L’écriture appartient à un exercice ouvert (un exercice de l’année civile est créé si la date est proche). | Toute écriture est dans un exercice.                       | « L’exercice … est clôturé. » ou « Aucun exercice ne couvre le … »                                                                                          |
| Une écriture déséquilibrée est refusée.                                                                    | Principe de la comptabilité.                               | « Écriture déséquilibrée : débit … ≠ crédit …. »                                                                                                            |

## Si ça ne marche pas

- « Aucune session de caisse à comptabiliser sur cette période. » : toutes les sessions clôturées de la période ont déjà leur écriture, ou aucune caisse n’a été clôturée. Vérifiez les dates, et que la caisse a bien été [clôturée](aide:cloturer-la-caisse).
- Le total ne ressemble pas à vos tickets : ouvrez « Voir les lignes », puis comparez avec les [opérations de la caisse](app:/caisse/operations).
