---
title: Les réglages de la caisse et de la cagnotte
module: admin
roles: [ADMIN]
rules: [R-ADM-01, R-VTE-04, R-VTE-07, R-VTE-09, R-ADH-03, R-SES-07, R-SES-02]
related:
  [
    parametres-de-l-application,
    seuils-d-alerte,
    postes-et-sessions-de-caisse,
    rappels-et-envoi-des-courriels,
  ]
order: 20
updated: 2026-12-12
---

## À quoi ça sert

Dans [Paramètres](app:/admin/parametres), plusieurs cartes décident de ce que les caissiers peuvent faire. Les caisses les reçoivent en se synchronisant : un changement atteint un poste dès qu’il rafraîchit ses données (un poste hors ligne garde les anciennes valeurs jusqu’à son retour).

## Pas à pas

Modifiez la carte voulue, puis « Enregistrer » (chaque carte a son bouton).

| Carte                              | Réglage                                                                       | Valeur d’origine | Effet                                                                                                                                                                                                                    |
| ---------------------------------- | ----------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fond de caisse par défaut          | « Montant (€) »                                                               | 0 €              | Proposé à la toute première ouverture de caisse seulement. Ensuite, la caisse propose le « nouveau fond de caisse » de la dernière clôture : ce montant ne change pas ici.                                               |
| Découvert autorisé sur la cagnotte | « Montant maximal (€) »                                                       | 0 €              | La cagnotte peut descendre jusqu’à moins ce montant, pas en dessous. Question ouverte Q4 : 0 € tant que le bureau n’a pas tranché.                                                                                       |
| Options de caisse                  | « Accepter le virement comme règlement en caisse »                            | non              | Ajoute « Virement » aux moyens de règlement.                                                                                                                                                                             |
|                                    | « Autoriser les remises sur une ligne »                                       | non              | Permet au caissier d’appliquer une remise sur une ligne.                                                                                                                                                                 |
|                                    | « Bloquer la vente si l’adhésion est expirée »                                | non              | La caisse refuse la vente tant que l’adhésion n’est pas ajoutée au ticket.                                                                                                                                               |
|                                    | « Imposer un adhérent (ou une adhésion de passage) avant la première ligne »  | oui              | Le caissier choisit l’adhérent avant d’ajouter des produits.                                                                                                                                                             |
| Vente aux non-adhérents            | « Autoriser les ventes sans adhérent en caisse »                              | oui              | Décochée, une vente sans adhérent est refusée par la caisse.                                                                                                                                                             |
| Changement de caissier             | « Code caissier exigé (4 chiffres) »                                          | oui              | Les caissiers se relaient sans se déconnecter en touchant leur nom. Avec le code, personne ne peut encaisser au nom d’un autre ; sans code, le caissier est seulement déclaré, et le journal le signale « non vérifié ». |
| Étiquettes de balance              | « Décoder les étiquettes de balance en caisse » et « La valeur imprimée est » | non, le prix     | Codes 20 à 29 : préfixe, code article (5 chiffres, fin du code produit), valeur (5 chiffres), clé. La valeur est soit « le prix (centimes) », soit « le poids (grammes) ».                                               |
| Courriel du trésorier              | « Courriel »                                                                  | vide             | Reçoit le rapport de chaque clôture de caisse.                                                                                                                                                                           |

## Un code caissier oublié

Dans [Utilisateurs et rôles](app:/admin/utilisateurs), le bouton « Effacer le code caissier » efface le code d’un bénévole ; il en choisira un autre à la caisse. Voir [Utilisateurs et rôles](aide:utilisateurs-et-roles).

## Règles et contrôles

| Règle                                                                                                     | Pourquoi                                    | Ce que vous verrez                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Le montant du fond de caisse est un nombre (virgule ou point).                                            | Éviter une faute de frappe.                 | « Montant invalide. »                                                                                                                                                                          |
| Le découvert est positif ou nul.                                                                          | C’est un plafond, pas un solde.             | « Le découvert est un montant positif. »                                                                                                                                                       |
| Le courriel du trésorier est une adresse valide.                                                          | Le rapport de clôture doit lui parvenir.    | « Courriel invalide. »                                                                                                                                                                         |
| Une vente sans adhérent alors qu’elle est désactivée est refusée à l’écran.                               | Appliquer la règle de l’association.        | « La vente aux non-adhérents est désactivée : choisissez un adhérent. »                                                                                                                        |
| Adhésion expirée alors que le blocage est activé : le caissier doit ajouter l’adhésion.                   | Appliquer la règle de l’association.        | « Adhésion expirée : ajoutez l’adhésion au ticket. »                                                                                                                                           |
| Un ticket déjà imprimé (poste hors ligne) qui enfreint ces règles n’est jamais perdu : il est enregistré. | Le client est déjà reparti avec son ticket. | Une ligne rouge dans « À surveiller » et dans [Surveillance](app:/surveillance) : « Ticket(s) vendu(s) en dehors des règles de la boutique (remise, virement, prix, adhérent…) : à vérifier. » |

Les messages enregistrés sur le ticket sont par exemple « Remise accordée alors que les remises sont désactivées. », « Règlement par virement alors qu’il est désactivé en caisse. » ou « Vente sans adhérent ni adhésion sur le ticket. ». Voir [Tickets à vérifier](aide:tickets-a-verifier).

## Si ça ne marche pas

- Un caissier ne voit pas le nouveau réglage : son poste n’a pas encore rafraîchi ses données (hors ligne). Le réglage s’appliquera au retour du réseau.
- Un caissier a oublié son code : « Effacer le code caissier », puis il en choisit un nouveau à la caisse.
- Vous voulez comprendre un écart de caisse : voir [Postes et sessions de caisse](aide:postes-et-sessions-de-caisse).
