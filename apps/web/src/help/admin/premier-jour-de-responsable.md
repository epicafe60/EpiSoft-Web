---
title: Mon premier jour de responsable
module: admin
roles: [ADMIN, COMPTA]
start: true
order: 1
rules: [R-AUTH-05, R-ADM-05]
related:
  [
    a-surveiller-et-alertes,
    utilisateurs-et-roles,
    parametres-de-l-application,
    journal-d-audit,
    sauvegardes-de-la-base,
    qui-peut-faire-quoi,
    que-faire-si-pour-les-responsables,
  ]
updated: 2026-12-12
---

## À quoi ça sert

Être responsable, c’est veiller à ce que l’application tourne bien pour les autres bénévoles : qui a le droit de faire quoi, que les réglages soient justes, que la sauvegarde ait eu lieu, que rien d’anormal ne traîne. Cette page vous donne le tour des écrans, dans l’ordre où on s’en sert.

Deux rôles sont concernés : **Administration** (tous les écrans ci-dessous) et **Comptabilité** (le bloc « À surveiller » et la [Surveillance](app:/surveillance), mais pas l’Administration). Voir [Qui peut faire quoi](aide:qui-peut-faire-quoi).

## Chaque jour : deux minutes

1. Ouvrez l’**Accueil**. Le bloc « À surveiller » liste ce qui mérite un coup d’œil, chaque ligne menant à l’endroit où le traiter. S’il n’y a rien : « Rien à signaler : les contrôles sont au vert. » [Détails](aide:a-surveiller-et-alertes).
2. Si des tickets sont refusés ou enregistrés avec un avertissement, ouvrez [Surveillance](app:/surveillance) et classez-les un par un. [Détails](aide:tickets-a-verifier).
3. Si la caisse de la veille est restée ouverte, regardez [Administration › Caisse](app:/admin/caisse). [Détails](aide:postes-et-sessions-de-caisse).

## Une fois : régler l’application

- [Paramètres](app:/admin/parametres) : identité de l’association, mentions légales, options de caisse, courriels, seuils d’alerte. [Détails](aide:parametres-de-l-application).
- [Utilisateurs et rôles](app:/admin/utilisateurs) : donnez à chaque bénévole les rôles dont il a besoin, ni plus ni moins. [Détails](aide:utilisateurs-et-roles).
- [Adhésions](app:/admin/adhesions) : les types d’adhésion et leur prix. [Détails](aide:types-d-adhesion).
- [Courriels](app:/admin/courriels) et [Documents PDF](app:/admin/documents) : les textes envoyés et imprimés. [Détails des courriels](aide:modifier-les-courriels), [détails des PDF](aide:modifier-les-documents-pdf).

## De temps en temps

- [Journal d’audit](app:/admin/journal) : retrouver qui a fait quoi, et annuler une erreur de gestion. [Détails](aide:journal-d-audit).
- [Contrôles](app:/admin/controles) : l’application recoupe ses propres chiffres (stock, cagnottes, tickets, comptabilité). [Détails](aide:controles-de-coherence).
- [Sauvegardes](app:/surveillance/sauvegardes) : la dernière sauvegarde doit dater de moins d’une journée. [Détails](aide:sauvegardes-de-la-base).
- [Signalements](app:/signalements/gestion) : répondre aux bénévoles qui signalent un problème. [Détails](aide:gerer-les-signalements).

## Trois habitudes qui évitent la plupart des problèmes

- **Donnez peu de rôles.** Un caissier n’a pas besoin de la comptabilité.
- **Ne modifiez pas un réglage « pour essayer ».** Chaque changement s’applique tout de suite, pour toute l’épicerie (il est noté dans le journal, et la plupart s’annulent).
- **Ne partagez jamais votre compte administrateur.** Pour voir ce que voit un bénévole, utilisez « Usurper un utilisateur » ([détails](aide:utilisateurs-et-roles)) : vos actions restent notées à votre nom.
