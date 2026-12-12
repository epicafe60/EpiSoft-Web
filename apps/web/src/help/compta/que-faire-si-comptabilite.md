---
title: Que faire si… (comptabilité)
module: compta
roles: [COMPTA]
routes: []
rules: [R-CPT-04, R-CPT-05, R-CPT-14, R-CPT-18]
related:
  [
    regles-et-controles-de-la-comptabilite,
    saisir-une-ecriture,
    corriger-une-ecriture-validee,
    rapprocher-un-releve-bancaire,
    cloturer-l-exercice,
  ]
order: 90
updated: 2026-12-12
---

## À quoi ça sert

Les situations les plus fréquentes, avec ce que vous voyez à l’écran et ce qu’il faut faire. La liste complète des contrôles est dans [Règles et contrôles de la comptabilité](aide:regles-et-controles-de-la-comptabilite).

## Écritures

**« Écriture déséquilibrée : débit … ≠ crédit …. »**
Le total des débits n’est pas égal au total des crédits. Sous le tableau de saisie, le message « Écart : … au crédit (ou au débit) à compléter. » dit ce qui manque ; le bouton « Solder » d’une ligne y met le bon montant.

**« Aucun exercice ne couvre le … »**
La date saisie n’est dans aucun exercice : date mal tapée, ou exercice pas encore créé. Corrigez la date, ou créez l’exercice dans [Plan comptable](app:/compta/plan) (carte « Exercices »).

**« L’exercice … est clôturé. »**
On n’écrit plus dans un exercice clôturé. Passez l’écriture avec une date de l’exercice en cours. Si l’exercice a été clôturé par erreur, seul un administrateur peut le rouvrir, et seulement avant l’approbation des comptes ([Clôturer l’exercice](aide:cloturer-l-exercice)).

**« Cette écriture est validée : contre-passez-la pour la corriger. »**
Une écriture validée ne se modifie plus. Suivez [Corriger une écriture validée](aide:corriger-une-ecriture-validee).

**« Le compte … est désactivé. »**
Un compte du plan a été rendu inactif. Réactivez-le dans [Plan comptable](app:/compta/plan) (« Modifier », case « Compte actif ») ou choisissez un autre compte. Les écritures automatiques (ventes, banque) refusent aussi un compte désactivé.

**Je ne trouve pas une écriture.**
La liste est limitée aux 200 plus récentes : utilisez les filtres « Exercice », « Journal », « État » et « Rechercher » (libellé ou pièce).

**Valider la sélection échoue sur une écriture.**
Toute la sélection est refusée si une écriture ne peut pas être validée. Le message cite le libellé de l’écriture en cause : ouvrez-la, corrigez-la, puis revalidez.

## Propositions

**« Une proposition a changé : recalculez puis recommencez. »**
Des ventes ont été ajoutées entre l’affichage et le clic. Rechargez l’écran [Propositions](app:/compta/propositions), vérifiez, et générez à nouveau.

**L’état est « Validée, différente ».**
L’écriture validée ne correspond plus aux ventes (des tickets sont arrivés après). Elle ne se modifie pas : [contre-passez-la](aide:corriger-une-ecriture-validee), puis régénérez.

**« écriture(s) de ventes déjà saisie(s) … vérifiez pour ne pas compter deux fois. »**
Des ventes ont déjà été saisies à la main sur cette période. Ne générez que les périodes qui ne font pas doublon.

## Banque

**« Ce fichier n’est pas un relevé OFX. » / « Colonnes attendues : date, libellé et montant (ou débit et crédit). »**
Le fichier n’est pas dans un format reconnu. Téléchargez de nouveau le relevé depuis la banque au format OFX, CAMT.053 ou CSV avec une ligne de titres.

**« Ce format ne porte pas les soldes : indiquez le solde d’ouverture et de clôture. »**
Pour un CSV, tapez les deux soldes du relevé dans les champs prévus avant d’importer.

**Une ligne n’a pas de proposition.**
Choisissez « Autre compte… » et le compte voulu. Si le cas revient souvent, créez une [règle d’affectation](aide:regles-d-affectation-bancaires).

**« Écart de … € entre le relevé et ses lignes. »**
Les lignes importées ne couvrent pas la variation entre les soldes d’ouverture et de clôture. Vérifiez les soldes saisis à l’import et que toutes les pages du relevé ont été importées.

**Le rapprochement est faux et l’écriture est validée.**
« L’écriture … créée par ce rapprochement est validée : contre-passez-la d’abord, puis détachez la ligne. » Voir [Rapprocher un relevé](aide:rapprocher-un-releve-bancaire).

**« Ce virement a crédité la cagnotte du foyer n° … : la ligne reste rapprochée… »**
Ce rapprochement ne se défait pas, pour ne pas créditer la cagnotte deux fois. Pour reporter le virement sur un autre foyer, faites une correction sur les deux cagnottes (voir [La cagnotte du foyer](aide:cagnotte-du-foyer)).

## Clôture de l’exercice

**Le bouton « Clôturer l’exercice » est grisé.**
Un contrôle bloquant (croix rouge) reste, ou la case « Je confirme la clôture de … » n’est pas cochée. Lisez la liste des contrôles : [Clôturer l’exercice](aide:cloturer-l-exercice).

**« Le compte 890000 n’est pas soldé … : vérifiez les à-nouveaux. »**
C’est un avertissement, il ne bloque pas. Regardez la carte « Soldes d’ouverture » pour voir où sont les écarts.

**« Les comptes de l’exercice … ont été approuvés par l’assemblée générale : il ne peut plus être rouvert. »**
C’est définitif. Passez les corrections dans l’exercice en cours.

**« Le FEC ne peut pas être produit : … »**
Voir la liste des anomalies dans [Exporter le FEC](aide:exporter-le-fec).

## Clôtures Z

**« Une session de caisse est encore ouverte : clôturez la caisse d’abord. »**
Clôturez la caisse concernée ([Clôturer la caisse](aide:cloturer-la-caisse)), puis revenez sur [Clôtures Z](app:/compta/clotures-z).

**« Anomalie détectée » au contrôle de l’intégrité.**
Notez les codes (FIS-…) et les lignes affichées, et prévenez l’administrateur. Ne cherchez pas à corriger : le contrôle signale quelque chose modifié hors de l’application.
