---
title: Clôturer la caisse
module: caisse
roles: [CAISSE]
routes: [/caisse/cloture]
rules: [R-SES-02, R-SES-03, R-SES-04, R-SES-06, R-OFF-07]
related: [ouvrir-la-caisse, caisse-hors-ligne, changer-de-caissier, que-faire-si-a-la-caisse]
updated: 2026-12-12
---

## À quoi ça sert

À la fin de la journée, on compte le tiroir et on le compare à ce que l’application attend. C’est la même clôture pour toute l’épicerie : n’importe quel caissier peut la faire, une seule fois par session.

## Avant de commencer

- Le réseau doit être là : « La clôture nécessite le réseau : elle calcule les totaux sur le serveur. »
- Toutes les opérations doivent être envoyées (« Tout est envoyé » en haut de l’écran). Sinon : « N opération(s) de ce poste ne sont pas encore envoyées. Envoyez-les avant de clôturer. » avec le bouton « Envoyer maintenant ».

## Pas à pas

Ouvrez [la clôture](app:/caisse/cloture) depuis l’onglet « Clôture » en haut de la caisse.

1. **Comptez les espèces** : tapez le nombre de billets et de pièces de chaque valeur. Le total compté s’affiche.
2. Lisez le récapitulatif : nombre de tickets (et d’annulations), total des ventes, détail par mode de règlement, fond initial, ventes en espèces, encaissements hors ventes en espèces, puis **espèces théoriques** (ce qui devrait être dans le tiroir), **espèces comptées** et **écart**.
3. **Dépôt en banque** : tapez la somme retirée du tiroir pour la banque. Le **nouveau fond de caisse** est ce qui reste (compté moins dépôt) : il sera proposé à la prochaine ouverture.
4. **Chèques** : nombre et total des chèques (le total calculé est indiqué). **Carte** : total des tickets de carte (le total calculé est indiqué).
5. Écrivez un **commentaire** si l’application le demande (voir ci-dessous).
6. Validez : la fenêtre « Confirmer la clôture » répète le comptage, l’écart, le dépôt et le fond suivant. « Corriger le comptage » revient en arrière, « Confirmer la clôture » termine.
7. Le **rapport de clôture** s’affiche, imprimable. Il est aussi envoyé par courriel au trésorier.

## Règles et contrôles

| Règle                                                                          | Pourquoi                                       | Ce que vous verrez                                                                                                                                                         |
| ------------------------------------------------------------------------------ | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Un écart supérieur à 5 € (réglable) doit être expliqué.                        | Le trésorier doit pouvoir comprendre l’écart.  | « Il y a un écart de … dans le tiroir : recomptez, puis expliquez-le ci-dessous (obligatoire). »                                                                           |
| Clôturer avec des opérations non envoyées demande un motif.                    | Ces opérations ne sont pas dans les totaux.    | « Vous clôturez alors que des tickets ne sont pas envoyés : dites pourquoi ci-dessous (obligatoire). » et la case « Forcer la clôture malgré les opérations non envoyées » |
| Le commentaire fait au moins 3 caractères quand il est obligatoire.            | Un commentaire vide n’explique rien.           | Le bouton reste bloqué.                                                                                                                                                    |
| Si un autre caissier a vendu il y a moins de 15 minutes, on confirme.          | Après la clôture plus personne ne peut vendre. | « Un autre caissier est encore actif », boutons « Clôturer quand même » et « Pas encore ».                                                                                 |
| Un poste sans nouvelles depuis plus de 15 minutes est signalé.                 | Des tickets peuvent y attendre d’être envoyés. | « Sans nouvelles depuis plus de 15 minutes : … »                                                                                                                           |
| Si un autre caissier tient la caisse, la clôture est à son nom, avec son code. | On sait qui a compté.                          | Champ « Code caissier de … ».                                                                                                                                              |
| Une session ne se clôture qu’une fois.                                         | Le comptage est définitif.                     | La clôture ne se corrige ensuite qu’avec un responsable.                                                                                                                   |

## Si la caisse d’hier n’est pas clôturée

L’écran « La caisse d’hier n’est pas clôturée » vous amène directement ici. Comptez les espèces qui sont dans le tiroir et clôturez : une nouvelle caisse s’ouvrira ensuite pour aujourd’hui.

## Si ça ne marche pas

- « La session n’est pas encore connue du serveur : envoyez d’abord les opérations. » : la caisse a été ouverte sans réseau. Attendez l’envoi.
- Un écart que vous n’expliquez pas : recomptez d’abord, puis relisez les [opérations du jour](app:/caisse/operations) (un ticket annulé ou un versement oublié est la cause la plus fréquente).
