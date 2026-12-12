---
title: Créer et modifier un adhérent
module: membres
roles: [ADHERENTS]
routes: [/membres/nouveau, /membres/$id]
rules: [R-MBR-01, R-MBR-02, R-MBR-03, R-MBR-09, R-MBR-10]
related:
  [foyer-et-referent, badge-consentements-et-anonymisation, regles-et-controles-des-adherents]
updated: 2026-12-12
---

## À quoi ça sert

La fiche d’un adhérent permet de le servir à la caisse, de le joindre et de lui envoyer ses tickets.

## Créer un adhérent

1. Dans [Adhérents](app:/membres), « Nouveau membre » (ou [ici](app:/membres/nouveau)). Vérifiez d’abord, avec la recherche, que la personne n’existe pas déjà.
2. **Identité et contact** : nom et prénom obligatoires ; adresse, code postal (5 chiffres) et commune, téléphone, courriel.
3. **Foyer** : rattachez la personne à un foyer existant (« Foyer du membre »), ou laissez la création d’un nouveau foyer dont elle sera la référente.
4. **Statut** : « Nouveau » ou « Actif » pour quelqu’un qui doit pouvoir acheter.
5. Cochez la case de **prise de connaissance de la politique de confidentialité** : sans elle, la fiche n’est pas créée.
6. « Créer le membre ». Un badge peut être créé tout de suite : voir [badge](aide:badge-consentements-et-anonymisation).

## Modifier une fiche

Ouvrez la personne depuis la liste. Seuls les champs que vous changez sont enregistrés : ses rôles et ses autres informations ne sont pas perdus. « Fiche enregistrée. » confirme.

Cases utiles : lettre d’information, visible publiquement, **pas de courriel après un achat ou un versement** (le ticket n’est alors pas envoyé), droit à l’image (daté quand il est donné).

## Les statuts

| Statut  | Peut acheter ?                                              |
| ------- | ----------------------------------------------------------- |
| Nouveau | Oui                                                         |
| Actif   | Oui                                                         |
| Inactif | Non : « … est inactif et ne peut pas acheter. » à la caisse |
| Archivé | Non : « … est archivé et ne peut pas acheter. »             |

## Règles et contrôles

| Règle                                                                        | Pourquoi                                           | Ce que vous verrez                                                                    |
| ---------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Nom et prénom obligatoires.                                                  | Identifier la personne.                            | « Nom requis. » / « Prénom requis. »                                                  |
| Code postal à 5 chiffres, courriel valide.                                   | Éviter les fautes de frappe.                       | « Code postal à 5 chiffres. » / « Courriel invalide. »                                |
| Un courriel appartient à un seul membre.                                     | Les tickets et les mots de passe lui sont envoyés. | « Ce courriel est déjà utilisé par un autre membre. »                                 |
| Un identifiant de connexion est unique et sans espace.                       | Seuls les bénévoles qui se connectent en ont un.   | « Cet identifiant est déjà utilisé. » / « Lettres, chiffres, _ . - seulement. »       |
| La politique de confidentialité doit avoir été présentée (RGPD, article 13). | Informer la personne de l’usage de ses données.    | « Confirmez que la personne a pris connaissance de la politique de confidentialité. » |
| Un foyer est obligatoire.                                                    | Chaque personne appartient à un foyer.             | « Choisissez le foyer. »                                                              |
| Deux personnes ne modifient pas la même fiche en même temps.                 | Éviter d’écraser le travail de l’autre.            | « La fiche a été modifiée entre-temps. Rechargez-la avant d’enregistrer. »            |

Une vente à quelqu’un qui n’est pas adhérent ne crée pas de fiche : à la caisse, on laisse le champ adhérent vide (voir [adhésion de passage](aide:adherent-de-passage)).
