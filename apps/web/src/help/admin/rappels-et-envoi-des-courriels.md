---
title: Les courriels automatiques et leur envoi
module: admin
roles: [ADMIN]
rules: [R-ADM-01, R-ADM-08, R-ADH-04, R-CAG-06]
related:
  [
    parametres-de-l-application,
    modifier-les-courriels,
    journal-des-courriels,
    a-surveiller-et-alertes,
  ]
order: 40
updated: 2026-12-12
---

## À quoi ça sert

Quatre cartes de [Paramètres](app:/admin/parametres) commandent les courriels que l’application écrit seule. Le texte de chaque courriel se modifie ailleurs : [Modifier les courriels](aide:modifier-les-courriels).

## Pas à pas

Modifiez la carte voulue, puis « Enregistrer ».

| Carte                    | Réglage                                                                        | Valeur d’origine         | Effet                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Envoi des courriels      | « Activer l’envoi des courriels »                                              | coché                    | Décoché, aucun courriel ne part (liens de mot de passe, relances, alertes, rapports).                                               |
| Relance d’adhésion       | « Envoyer la relance » et « Jours avant l’échéance »                           | non coché, 15 jours      | Courriel au foyer avant la fin de son adhésion, une seule fois.                                                                     |
| Alerte dates limites     | « Envoyer l’alerte » et « Prévenir à l’avance (jours) »                        | coché, 7 jours           | Chaque matin, courriel et notification à l’équipe approvisionnements s’il y a des lots périmés ou proches de leur date.             |
| Rappel de cagnotte basse | « Envoyer le rappel », « Seuil (€) » et « Un rappel au plus tous les (jours) » | non coché, 5 €, 30 jours | Courriel au foyer (et notification) quand sa cagnotte passe sous le seuil, s’il a acheté récemment ; un rappel au plus par période. |

Les alertes du matin partent à partir de 7 h (heure de l’épicerie), une fois par jour et par type.

## Désactiver l’envoi : ce qui se passe

Quand « Activer l’envoi des courriels » est décoché :

- les courriels sont tout de même écrits et consignés dans le [journal des courriels](app:/surveillance/courriels), avec l’état « Non envoyé » et la raison « Envoi des courriels désactivé dans l’administration. » ;
- ils ne partiront pas en différé à la réactivation ;
- les liens de mot de passe restent obtenables avec la commande d’invitation du serveur (à demander à la personne qui s’occupe du serveur) ;
- ces courriels « non envoyés » ne comptent pas parmi les échecs signalés dans « À surveiller ».

## Règles et contrôles

| Règle                                                              | Pourquoi                              | Ce que vous verrez                                                  |
| ------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------- |
| « Jours avant l’échéance » et « Prévenir à l’avance » : de 1 à 60. | Un délai absurde ne servirait à rien. | Le champ est refusé avec un message sous la case.                   |
| « Un rappel au plus tous les (jours) » : de 7 à 365.               | Ne pas harceler un foyer.             | Le champ est refusé avec un message sous la case.                   |
| Le seuil de cagnotte basse est un montant strictement positif.     | Un seuil à 0 ne préviendrait jamais.  | « Seuil positif attendu. »                                          |
| Rien à signaler : aucun courriel d’alerte.                         | Éviter les messages inutiles.         | L’alerte « dates limites » ne part que s’il y a des lots concernés. |

## Si ça ne marche pas

- Un bénévole dit n’avoir rien reçu : ouvrez le [journal des courriels](app:/surveillance/courriels) et cherchez son adresse. « Non envoyé » avec une raison : corrigez l’adresse ou la cause, puis « Renvoyer ».
- Tout est « Non envoyé » avec « Envoi des courriels désactivé dans l’administration. » : cochez « Activer l’envoi des courriels ».
- Tous les courriels échouent sans que l’envoi soit désactivé : la messagerie du serveur est à vérifier ; voir [Journal des courriels](aide:journal-des-courriels).
