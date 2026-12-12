---
title: Les types d’adhésion et leur prix
module: admin
roles: [ADMIN]
routes: [/admin/adhesions]
rules: [R-ADH-01, R-ADH-05]
related: [parametres-de-l-application, journal-d-audit]
order: 80
updated: 2026-12-12
---

## À quoi ça sert

Quand un foyer adhère, il choisit un type d’adhésion (par exemple annuelle, ou de passage). Chaque type a un libellé, un prix et une durée. Vous les modifiez ici, sans toucher au code.

## Pas à pas

1. Ouvrez [Administration › Adhésions](app:/admin/adhesions). Le tableau liste les types : « Libellé », « Prix (€) », « Durée (mois) », « Actif ».
2. Changez les champs de la ligne voulue : le bouton « Enregistrer » de la ligne devient actif.
3. Cliquez sur « Enregistrer ». Chaque ligne s’enregistre séparément.

Une **durée de 0 mois** vaut pour le jour même : c’est l’adhésion de passage. Décocher « Actif » retire le type de ceux que l’on peut choisir sans effacer l’historique des adhésions déjà prises.

Cet écran modifie les types qui existent ; il ne sert pas à en créer de nouveaux.

## Ce qui change quand on modifie un prix

La caisse vend l’adhésion comme un produit de service : en enregistrant, le prix et le nom de ce produit (« Adhésion » suivi du libellé en minuscules) sont mis à jour. Le prix suivant est donc celui que verront les caissiers, et celui d’une adhésion prise en caisse. Les adhésions déjà enregistrées ne changent pas.

## Règles et contrôles

| Règle                                               | Pourquoi                                 | Ce que vous verrez                                                                                         |
| --------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Le prix va de 0 à 1 000 €, sans valeur négative.    | Éviter une faute de frappe.              | « Tarif invalide (entre 0 et 1 000 €). »                                                                   |
| La durée est un nombre entier de mois, de 0 à 60.   | Une durée doit être un nombre de mois.   | Le champ « Durée (mois) » n’accepte que des chiffres.                                                      |
| Le libellé est obligatoire (60 caractères au plus). | Il figure sur les tickets et les écrans. | La ligne reste à enregistrer, avec un message d’erreur au-dessus du tableau.                               |
| Chaque modification est notée.                      | Pouvoir retrouver qui a changé un prix.  | Une ligne « membership_type.update » dans le [journal d’audit](app:/admin/journal), que l’on peut annuler. |

## Si ça ne marche pas

- Le bouton « Enregistrer » reste grisé : aucun champ de la ligne n’a changé.
- Un message rouge s’affiche au-dessus du tableau : lisez-le, corrigez la valeur et recommencez.
- Un prix enregistré par erreur : remettez l’ancien prix, ou annulez l’action dans le [journal d’audit](aide:journal-d-audit).
