---
title: Rapports enregistrés et exports
module: stats
roles: [STATS]
rules: [R-STA-04, R-STA-05]
related: [lire-les-statistiques, exporter-en-excel, base-de-donnees-et-conservation]
order: 30
updated: 2026-12-12
---

## À quoi ça sert

Un **rapport enregistré** garde un nom, une analyse et ses filtres, pour le rouvrir en un clic. Ce n’est jamais une requête libre : seulement un type d’analyse fixe et ses réglages. Les **exports Excel** donnent le tableau affiché.

## Pas à pas

1. Dans [Statistiques](app:/stats), choisissez l’analyse et réglez les filtres.
2. En bas, dans « Rapports enregistrés », tapez le **Nom du rapport**. Cochez **Partagé avec l’équipe** si les autres personnes avec le rôle Statistiques doivent le voir. Cliquez sur **Enregistrer ces filtres**.
3. Pour le rouvrir, cliquez sur son nom : l’analyse et les filtres se remettent.
4. Pour le supprimer, cliquez sur la corbeille à côté de son nom.
5. Pour exporter, cliquez sur **Exporter Excel** au-dessus du tableau (disponible sur toutes les analyses sauf « Tendance du CA »).

## Règles et contrôles

| Règle                                                               | Pourquoi                                          | Ce que vous verrez                                             |
| ------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------- |
| Un rapport enregistré garde l’analyse et les filtres, rien d’autre. | Pas de requête libre, donc pas de risque.         | Le nom suivi du type d’analyse, et « · partagé » si besoin.    |
| Un rapport personnel n’est vu que par son auteur.                   | Vie privée de chacun.                             | Les rapports partagés sont vus de toute l’équipe Statistiques. |
| Seul l’auteur ou un administrateur supprime un rapport.             | Ne pas effacer le travail d’un autre.             | Un refus si vous n’êtes ni l’un ni l’autre.                    |
| Enregistrer et supprimer un rapport sont journalisés.               | Tout est tracé.                                   | Des lignes dans le [journal d’audit](aide:journal-d-audit).    |
| « Tendance du CA » s’enregistre comme « Ventes et marge ».          | Le rapport enregistré ne connaît pas la tendance. | Il s’ouvre sur l’analyse « Ventes et marge ».                  |
| Aucun rapport.                                                      | Rassurer.                                         | « Aucun rapport enregistré. »                                  |

## L’export complet de la base

Un administrateur peut exporter **toute la base** en un classeur Excel, une feuille par table. L’export laisse de côté les sessions, les jetons de mot de passe, la file des courriels, les médias, les abonnements de notification et les tables de la caisse, ainsi que les colonnes sensibles. Il est journalisé. Voir [Base de données et conservation](aide:base-de-donnees-et-conservation).

## Si ça ne marche pas

Un rapport ne se rouvre pas comme prévu : vérifiez la période, car elle est enregistrée avec le rapport. Pour les autres exports Excel, voir [Exporter en Excel](aide:exporter-en-excel).
