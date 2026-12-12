---
title: Tickets à vérifier
module: admin
roles: [ADMIN, COMPTA]
routes: [/surveillance]
related:
  [
    a-surveiller-et-alertes,
    annuler-ou-rembourser-un-ticket,
    regles-et-controles-de-la-caisse,
    caisse-hors-ligne,
  ]
order: 20
updated: 2026-12-12
---

## À quoi ça sert

L’écran [Surveillance](app:/surveillance) s’ouvre sur l’onglet **Tickets à vérifier**. Il a deux cartes :

- **Tickets refusés par le serveur** : un ticket refusé n’a modifié ni le stock ni la cagnotte. Le caissier le retrouve dans « Opérations du jour » pour le ressaisir ;
- **Tickets enregistrés avec un avertissement** : ces ventes sont bien enregistrées, mais quelque chose sortait de l’ordinaire (prix, quantité, remise, stock négatif, horloge du poste).

## Pas à pas

1. Ouvrez [Surveillance](app:/surveillance) (onglet « Tickets à vérifier »).
2. Pour un ticket refusé, lisez le motif en gras, la date, le poste, le type et le montant, puis les lignes. Faites ressaisir la vente par le caissier si elle doit exister.
3. Une fois le cas réglé, cliquez sur **Classer**.
4. Pour un ticket avec avertissement, lisez le tableau (Ticket, Avertissements, Total), vérifiez la vente, puis cliquez sur **Vu**.

## Règles et contrôles

| Règle                                                                                                           | Pourquoi                                            | Ce que vous verrez                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Un ticket refusé ne change ni stock ni cagnotte.                                                                | Le serveur refuse sans rien enregistrer.            | Une ligne rouge avec le badge « Refusé ».                                                                                           |
| Un ticket déjà imprimé qui enfreint une règle de la boutique reste signalé en erreur jusqu’à ce qu’on l’ait vu. | Il est passé parce que le ticket était imprimé.     | « Ticket(s) vendu(s) en dehors des règles de la boutique (remise, virement, prix, adhérent…) : à vérifier. » dans « À surveiller ». |
| Les avertissements simples comptent sur 30 jours.                                                               | Ne pas garder indéfiniment de vieux avertissements. | « Ticket(s) enregistré(s) avec un avertissement (prix inhabituel, stock négatif…). »                                                |
| Rien à examiner.                                                                                                | Rassurer.                                           | « Aucun ticket refusé. » et « Aucun avertissement à examiner. »                                                                     |

## Si ça ne marche pas

- Pour corriger ou rembourser une vente enregistrée, voir [Annuler ou rembourser un ticket](aide:annuler-ou-rembourser-un-ticket).
- Pour comprendre les contrôles de la caisse, voir [Règles et contrôles de la caisse](aide:regles-et-controles-de-la-caisse).
