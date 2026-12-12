---
title: Les paramètres de l’application
module: admin
roles: [ADMIN]
routes: [/admin, /admin/parametres]
rules: [R-ADM-01, R-ADM-05, R-ADM-06]
related:
  [
    reglages-de-la-caisse,
    seuils-d-alerte,
    rappels-et-envoi-des-courriels,
    tva-et-comptes-automatiques,
    mentions-legales-et-identite,
    journal-d-audit,
    annuler-une-action,
  ]
order: 10
updated: 2026-12-12
---

## À quoi ça sert

[Administration › Paramètres](app:/admin/parametres) rassemble les réglages de l’épicerie. Chaque réglage est une carte à part avec son propre bouton « Enregistrer » : on en modifie un sans toucher aux autres. Un changement s’applique tout de suite, pour tous les bénévoles.

## Pas à pas

1. Ouvrez [Paramètres](app:/admin/parametres) et trouvez la carte du réglage (titres ci-dessous).
2. Modifiez la valeur. Le bouton « Enregistrer » ne devient actif qu’une fois la valeur changée.
3. Cliquez sur « Enregistrer » : « Enregistré. » s’affiche. Si une valeur est refusée, le message apparaît sous le champ concerné.

Le réglage est noté dans le [journal d’audit](aide:journal-d-audit), avec l’ancienne et la nouvelle valeur ; il peut être [annulé](aide:annuler-une-action).

## Les cartes de cette page

| Carte                                                                                                                                                           | Ce qu’elle règle                                 | Où en lire plus                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------- |
| Identité de l’application                                                                                                                                       | Nom du logiciel, nom court, couleur, logo        | Ci-dessous                                                    |
| Fuseau horaire                                                                                                                                                  | Le jour de chaque ticket, clôture et statistique | Ci-dessous                                                    |
| Identité de l’association                                                                                                                                       | Nom, adresse, SIREN, RNA, courriel, téléphone    | [Mentions légales](aide:mentions-legales-et-identite)         |
| Mentions légales et confidentialité                                                                                                                             | Textes des pages publiques                       | [Mentions légales](aide:mentions-legales-et-identite)         |
| Fond de caisse par défaut, Découvert autorisé, Options de caisse, Étiquettes de balance, Vente aux non-adhérents, Changement de caissier, Courriel du trésorier | La caisse et la cagnotte                         | [Réglages de la caisse](aide:reglages-de-la-caisse)           |
| Marge cible et arrondi, Planches d’étiquettes, Information du consommateur sur les produits alimentaires, Marge proposée sur un nouveau produit                 | Le catalogue                                     | Ci-dessous                                                    |
| Boutique en ligne                                                                                                                                               | Ouvre ou ferme la boutique aux adhérents         | Ci-dessous                                                    |
| Envoi des courriels, Relance d’adhésion, Alerte dates limites, Rappel de cagnotte basse                                                                         | Les courriels automatiques                       | [Courriels automatiques](aide:rappels-et-envoi-des-courriels) |
| Seuils d’alerte                                                                                                                                                 | À partir de quand l’application prévient         | [Seuils d’alerte](aide:seuils-d-alerte)                       |
| Régime de TVA, Comptes des écritures automatiques                                                                                                               | La TVA et la comptabilité automatique            | [TVA et comptes](aide:tva-et-comptes-automatiques)            |

## Identité de l’application

« Nom du logiciel » et « Nom court de l’association » apparaissent partout : menu, connexion, courriels, notifications. Le nom court commence les objets de courriel (exemple : « Épicafé : ticket 12 »). « Couleur principale » colore les boutons et les liens du thème clair. « Choisir une image » prend le logo dans la bibliothèque d’images (PNG, JPEG, WebP ou GIF, 500 Ko au plus, ou une nouvelle image) ; « Remettre le logo d’origine » revient au logo fourni avec l’application.

## Fuseau horaire

C’est celui de l’épicerie (exemples : Europe/Paris, America/Martinique, Indian/Reunion). Il décide du jour d’un ticket, d’une clôture, d’une statistique, et s’applique immédiatement. Il ne déplace aucune opération passée, mais le jour affiché de certains tickets peut changer : l’application demande donc « Changer le fuseau horaire ? » avant d’enregistrer.

## Réglages du catalogue

- **Marge cible et arrondi** : « Taux de marque cible (%) » (de 0 à 95) est proposé à la réception ; « Arrondi du prix » se choisit entre « au centime », « à 0,05 € » et « à 0,10 € ».
- **Planches d’étiquettes** : 24 étiquettes (3 × 8) ou 40 étiquettes (4 × 10) par page A4.
- **Information du consommateur sur les produits alimentaires** : une case, « Demander et afficher les allergènes et les ingrédients », désactivée par défaut. Activée, la fiche produit demande allergènes, ingrédients, quantité nette et origine (règlement UE 1169/2011) : un produit alimentaire incomplet est refusé, n’a pas d’étiquette et n’est pas proposé en ligne. Désactivée, rien de cela n’est demandé ni affiché, et les informations déjà saisies sont conservées. Le lot et la date limite à la réception restent demandés dans tous les cas.
- **Marge proposée sur un nouveau produit** : à la création d’un produit, la fiche propose en gris un prix de vente TTC égal au prix d’achat TTC augmenté de ce pourcentage (10 par défaut). C’est une simple suggestion : le prix n’est enregistré que si on la reprend ou qu’on en saisit un autre.

## Boutique en ligne

Décochée (« Activer la boutique en ligne »), la boutique n’est plus accessible aux adhérents : plus de catalogue, de panier ni de commande. Les commandes déjà passées restent gérables par l’équipe.

## Règles et contrôles

| Règle                                                                         | Pourquoi                                                              | Ce que vous verrez                                                                             |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Le nom du logiciel et le nom court sont obligatoires (40 caractères au plus). | Ils figurent partout.                                                 | « Nom requis. »                                                                                |
| La couleur est au format #RRGGBB et assez foncée.                             | Le texte blanc des boutons doit rester lisible.                       | « Couleur au format #RRGGBB. » ou « Couleur trop claire : le texte blanc y serait illisible. » |
| Le fuseau doit être un nom IANA connu.                                        | Un nom inconnu fausserait toutes les dates.                           | « Fuseau horaire inconnu (exemple : Europe/Paris). »                                           |
| Le SIREN comporte 9 chiffres ; le RNA est de la forme W123456789.             | Ces numéros figurent dans les mentions légales.                       | « Le SIREN comporte 9 chiffres. » ; « Le RNA est de la forme W123456789. »                     |
| Un montant se saisit avec une virgule ou un point.                            | Éviter une erreur de saisie.                                          | « Montant invalide. »                                                                          |
| Le logo choisi doit encore exister dans la bibliothèque.                      | Une image supprimée ne peut plus s’afficher.                          | « Ce logo n’existe plus : choisissez-en un autre. »                                            |
| Une valeur refusée n’est pas enregistrée.                                     | Les réglages sont vérifiés par le serveur, pas seulement par l’écran. | « Certaines valeurs sont invalides. » avec le détail sous chaque champ.                        |

## Si ça ne marche pas

- Le bouton « Enregistrer » reste grisé : vous n’avez encore rien changé dans cette carte.
- Vous avez enregistré une mauvaise valeur : ouvrez le [journal d’audit](app:/admin/journal), repérez la ligne « setting.update » et utilisez « Annuler… » ([détails](aide:annuler-une-action)).
- Un réglage de courriel ne change rien chez les destinataires : vérifiez la case « Activer l’envoi des courriels » ([détails](aide:rappels-et-envoi-des-courriels)).
