---
title: Modérer les avis clients
module: catalogue
roles: [PRODUITS]
routes: [/catalogue/avis]
related: [liste-des-produits, creer-ou-modifier-un-produit]
updated: 2026-12-12
---

## À quoi ça sert

Dans la boutique en ligne, les adhérents peuvent noter un produit (de 1 à 5) et laisser un commentaire de 500 caractères au plus. Rien n’est publié avant votre accord : [Avis clients](app:/catalogue/avis) est la file d’attente de modération. La note moyenne affichée dans la boutique ne compte que les avis publiés.

## Pas à pas

1. Ouvrez [Avis clients](app:/catalogue/avis) (bouton de la page Produits). Chaque ligne indique le produit, l’auteur et la date, la note sur 5 et le commentaire.
2. Lisez l’avis, puis :
   - « Publier » : l’avis devient visible dans la boutique, sous le nom abrégé de son auteur (« Anne D. ») ;
   - « Masquer » : l’avis n’est pas publié.
3. L’avis traité quitte la liste. Quand tout est traité : « Aucun avis à modérer. »

## À savoir

- Chaque adhérent n’a qu’un avis par produit. S’il le modifie, il revient en attente de modération et reprend sa place dans cette liste.
- L’auteur voit son propre avis même tant qu’il n’est pas publié.
- Votre choix (publier ou masquer) est enregistré dans le journal.

## Si ça ne marche pas

- **La liste est vide alors que des avis ont été écrits.** Elle ne montre que les avis en attente : les avis déjà publiés ou masqués n’y sont plus.
- **Je voulais masquer un avis déjà publié.** Cet écran ne montre que les avis en attente : il n’offre pas de moyen de retirer un avis déjà publié.
