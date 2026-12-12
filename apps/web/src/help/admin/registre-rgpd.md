---
title: Le registre RGPD
module: admin
roles: [ADMIN]
routes: [/admin/registre]
rules: [R-ADM-05, R-MBR-08]
related:
  [
    mentions-legales-et-identite,
    base-de-donnees-et-conservation,
    badge-consentements-et-anonymisation,
  ]
order: 140
updated: 2026-12-12
---

## À quoi ça sert

Une association qui garde des données sur des personnes (ici les adhérents et leurs achats) doit tenir un **registre des traitements** (article 30 du RGPD) : pour chaque usage des données, pourquoi, sur quelle base légale, quelles données, de qui, pour qui, combien de temps. [Administration › Registre RGPD](app:/admin/registre) le **génère** à partir de la liste tenue avec le code de l’application. Vous n’avez rien à saisir.

## Pas à pas

1. Ouvrez [Registre RGPD](app:/admin/registre).
2. Chaque carte est un traitement : « Gestion des adhérents et des foyers », « Ventes, cagnotte et tickets », « Accès à l’application et sécurité », « Courriels et notifications », « Preuves de consentement », « Commandes en ligne, avis et favoris », « Journal des modifications », « Traçabilité des lots », « Signalements ».
3. Chaque carte donne **Pourquoi** (la finalité), **Base légale**, **Données**, **Personnes**, **Destinataires**, **Conservation**, et sous forme de petit texte les **Tables** de la base qui contiennent ces données, avec le nombre de lignes d’aujourd’hui.
4. Pour garder une copie (contrôle de la CNIL, demande d’un adhérent), imprimez la page ou enregistrez-la en PDF depuis votre navigateur.

## Ce qu’il faut savoir

- Le registre est une **photographie du code** : si l’application évolue, le registre évolue avec elle. Il ne dit rien des données que vous auriez ajoutées hors de l’application.
- Les durées de « Conservation » affichées sont des références du code, comme le dit la page elle-même : la politique de conservation paramétrable les remplacera. Les durées réellement appliquées par la purge se règlent dans [Base de données](aide:base-de-donnees-et-conservation).
- Les pages publiques « Mentions légales » et « Politique de confidentialité » reprennent ces informations pour les adhérents : [Identité et mentions légales](aide:mentions-legales-et-identite).
- Un adhérent peut demander l’accès à ses données ou leur effacement : voir [Badge, consentements et anonymisation](aide:badge-consentements-et-anonymisation).

## Règles et contrôles

| Règle                                                              | Pourquoi                                       | Ce que vous verrez                                                                    |
| ------------------------------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Le registre est réservé aux administrateurs.                       | Il décrit toutes les données de l’épicerie.    | Les autres rôles sont renvoyés à l’accueil.                                           |
| Le nombre de lignes est celui de la base au moment de l’ouverture. | Montrer ce qui est vraiment gardé.             | Les chiffres changent d’une visite à l’autre.                                         |
| L’anonymisation d’un adhérent est définitive.                      | RGPD : les données effacées ne reviennent pas. | Elle ne figure pas parmi les actions annulables ([détails](aide:annuler-une-action)). |

## Si ça ne marche pas

- Un traitement manque ou une durée vous paraît fausse : ce n’est pas modifiable ici ; signalez-le avec « Signaler un problème » ([détails](aide:signaler-un-probleme)).
- Les tables ne s’affichent pas : rechargez la page ; si l’erreur persiste, notez la « Référence » affichée et regardez [Erreurs du serveur](aide:erreurs-du-serveur).
