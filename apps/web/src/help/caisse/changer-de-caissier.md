---
title: Changer de caissier sans se déconnecter
module: caisse
roles: [CAISSE]
routes: [/caisse]
rules: [R-SES-07, R-VTE-01]
related: [encaisser-une-vente, cloturer-la-caisse, caisse-hors-ligne]
updated: 2026-12-12
---

## À quoi ça sert

Plusieurs bénévoles se relaient sur le même poste. Plutôt que de se déconnecter et se reconnecter, on indique **qui encaisse** : son nom figure sur les tickets. La session de la personne connectée reste ouverte, avec ses droits à elle.

## Pas à pas

1. Cliquez sur le nom du caissier (en haut de l’écran de vente, ou dans la fenêtre Règlement : « Changer de caissier »).
2. Dans « Qui encaisse ? », tapez le début du nom et cliquez sur la personne. Les caissiers récemment connectés sont en premier.
3. Selon le réglage de l’association :
   - **Code demandé :** tapez votre code caissier à 4 chiffres (avec le pavé ou le clavier).
   - **Pas de code :** le changement est immédiat.
4. **Première fois, sans code encore :** l’écran vous demande de choisir 4 chiffres, de les confirmer et de taper votre mot de passe. Vous n’aurez plus à le retaper. « Plus tard » est possible : les ventes sont alors signalées « non vérifié ».
5. **Reprendre la caisse sous votre propre compte** quand vous êtes la personne connectée : choisissez-vous, puis tapez votre mot de passe (« Revenir à mon compte »).

## Règles et contrôles

| Règle                                                                 | Pourquoi                                                           | Ce que vous verrez                                                                                             |
| --------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Le code a 4 chiffres.                                                 | Rapide à taper, mais personnel.                                    | « Le code caissier comporte 4 chiffres. »                                                                      |
| Un code trop facile est refusé (1234, 0000, 1111…).                   | Éviter qu’un autre l’utilise à votre place.                        | « Ce code est trop facile à deviner. »                                                                         |
| Les deux saisies du code doivent être identiques.                     | Éviter une faute de frappe.                                        | « Les deux codes ne sont pas identiques. »                                                                     |
| Après 5 codes faux de suite, ce code est refusé 1 minute.             | Empêcher de deviner le code.                                       | Le code est refusé pendant une minute.                                                                         |
| Après 15 minutes sans ticket, la caisse redemande qui encaisse.       | Une caisse laissée ouverte ne vend pas au nom du dernier caissier. | « La caisse est restée inactive : qui encaisse ? Choisissez votre nom, puis encaissez. »                       |
| Hors ligne, le code ne peut pas être vérifié.                         | Le code est vérifié par le serveur uniquement.                     | « Le poste est hors ligne… avec la mention « caissier non vérifié », à confirmer avec cette personne. »        |
| Le caissier choisi ne reçoit pas les droits de la personne connectée. | Chacun garde ses droits.                                           | Par exemple, forcer un découvert de cagnotte ne marche que si la personne connectée tient elle-même la caisse. |

Le code caissier ne connecte personne : il dit seulement qui tient la caisse.
