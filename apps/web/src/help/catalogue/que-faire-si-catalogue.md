---
title: Que faire si… au catalogue
module: catalogue
roles: [PRODUITS, APPROS]
order: 90
related:
  [
    creer-ou-modifier-un-produit,
    tva-et-prix-de-vente,
    information-du-consommateur,
    etiquettes,
    regles-et-controles-du-catalogue,
  ]
updated: 2026-12-12
---

## Je ne trouve pas un produit dans la liste

Le statut est sur « Actif » par défaut : choisissez « Tous les statuts ». Vérifiez aussi les filtres « Fournisseur » et « Étiquettes à imprimer ». Un code-barres se cherche en entier ; un nom, avec un ou plusieurs de ses mots. La liste s’arrête à 1 000 produits. [Détails](aide:liste-des-produits).

## Je n’ai pas les boutons « Nouveau produit », « Prix en masse »…

Votre rôle ne le permet pas : seul le rôle « Produits » modifie le catalogue. Les personnes des approvisionnements consultent les fiches sans pouvoir les enregistrer.

## L’écran m’annonce un produit « au nom très proche »

Ouvrez-le avant de continuer : si c’est le même produit, modifiez-le plutôt que d’en créer un second. S’il est « désactivé », passez-le à « Actif » plutôt que de le recréer : l’historique est conservé. Si c’est vraiment un autre produit (un autre conditionnement), continuez.

## « Le montant de TVA ne correspond pas au taux »

La TVA ne se tape pas. Saisissez le « PA HT (€) » : le montant de TVA et le « PA TTC (€) » se remplissent. Si vous n’avez que le ticket de caisse du magasin, saisissez le PA TTC. [Détails](aide:tva-et-prix-de-vente).

## Le prix de vente est refusé : « la revente à perte est interdite »

Le prix de vente est inférieur au prix d’achat. Vérifiez le PA HT et le taux de TVA ; sinon relevez le prix de vente. Pour une vraie exception (produit périssable menacé, fin de série), renseignez le champ « Motif de vente sous le prix d’achat » qui apparaît, puis enregistrez de nouveau.

## L’application refuse « bio » ou « local »

- « Bio » : le fournisseur du produit doit avoir un certificat bio complet et non expiré sur sa fiche. [Détails](aide:information-du-consommateur).
- « Local » : renseignez « Pourquoi « local » ? » avec le producteur et le lieu ou la distance.

## Un produit alimentaire est refusé : « Liste des ingrédients obligatoire… »

L’association a activé l’information du consommateur : un produit alimentaire doit avoir son choix d’allergènes, ses ingrédients, sa quantité nette s’il se vend à la pièce et, pour certaines familles, son origine. Complétez la fiche. Si le produit n’est pas alimentaire (un service, un objet), décochez « Produit alimentaire ».

## Le code-barres est refusé

« Code-barres invalide » : un chiffre est faux (la clé de contrôle ne correspond pas), ressaisissez-le ou scannez-le. « Déjà attribué à un autre produit » : ce code-barres est sur une autre fiche, qu’il faut ouvrir pour le retirer ou corriger. Séparez plusieurs codes-barres par un espace.

## Je ne peux pas changer le code d’un produit

Le produit a déjà été vendu : son code ne change plus (« Non modifiable : produit déjà vendu. »). Désactivez-le (statut « Inactif ») et créez-en un nouveau si le code est vraiment à refaire.

## J’ai modifié un prix de vente : l’étiquette ?

Le produit est entré dans la file des étiquettes : voir [Étiquettes](aide:etiquettes).

## Le stock affiché est faux

Dans la fiche, « Mouvements de stock » montre ce qui l’a fait bouger. Une erreur ponctuelle se corrige avec « Corriger » (« ± qté » et un « Motif »). Pour tout un rayon, faites un [inventaire](aide:inventaire).

## J’ai enregistré une erreur de prix

Corrigez le prix sur la fiche : l’« Historique des prix » garde les deux valeurs et qui les a saisies. Pensez à réimprimer l’étiquette.
