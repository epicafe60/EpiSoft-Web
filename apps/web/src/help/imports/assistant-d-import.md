---
title: L’assistant d’import
module: stats
roles: [PRODUITS, ADHERENTS]
routes: [/imports]
rules: [R-IMP-03, R-IMP-04]
related: [importer-des-produits, importer-des-membres, regles-et-controles-des-imports]
order: 10
updated: 2026-12-12
---

## À quoi ça sert

L’écran [Imports](app:/imports) charge un fichier CSV ou Excel de **produits** ou de **membres**. Un **aperçu** des changements précède toujours l’application, et rejouer un fichier ne crée aucun doublon.

Les produits demandent le rôle **Produits**, les membres le rôle **Adhérents** : la liste « Données à importer » ne propose que ce que vous pouvez faire.

## Pas à pas

1. Ouvrez [Imports](app:/imports).
2. Choisissez les **Données à importer** : Produits ou Membres.
3. Choisissez le **Format du fichier** : **Export Epicerio** (colonnes à leur position habituelle) ou **Fichier libre (en-têtes)** (la première ligne contient des en-têtes, reconnus automatiquement ; l’écran en donne la liste).
4. Choisissez le **Fichier** (.csv, .txt ou .xlsx, 10 Mo au plus). Pour un classeur Excel, c’est la première feuille qui est lue.
5. Réglez les options (voir [Importer des produits](aide:importer-des-produits) et [Importer des membres](aide:importer-des-membres)).
6. Cliquez sur **Aperçu**. Lisez les compteurs « à créer », « à mettre à jour », « inchangés », « erreurs », puis le tableau Ligne, Élément, Action, Changements.
7. Si tout est bon, cliquez sur **Appliquer l’import**. Un message résume : « Import terminé : … créé(s), … mis à jour, … inchangé(s), … erreur(s) ».
8. L’**Historique des imports** en bas liste la date, le type, le fichier et le résultat.

## Règles et contrôles

| Règle                                                          | Pourquoi                              | Ce que vous verrez                                                                                    |
| -------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| L’aperçu ne modifie rien.                                      | Voir avant d’agir.                    | Les lignes inchangées ne sont pas listées, et le tableau montre 300 lignes au plus.                   |
| Rien à appliquer sans changement.                              | Éviter un import vide.                | Le bouton « Appliquer l’import » reste grisé ; « Rien à importer : tout est déjà à jour. »            |
| Rejouer un fichier ne crée pas de doublon.                     | Sécuriser une erreur de manipulation. | Les lignes déjà prises en compte passent en « Inchangé ».                                             |
| L’import se fait en une seule opération, et il est journalisé. | Tout ou rien, et traçable.            | Une ligne « import » dans le journal d’audit et dans l’historique.                                    |
| Les colonnes indispensables doivent être trouvées.             | Sans elles, rien n’est identifiable.  | « Colonnes à associer : … » (produits : Code produit, Nom ; membres : Nom, Prénom)                    |
| Fichier absent ou vide.                                        | Rien à lire.                          | « Fichier absent : envoyez-le en application/octet-stream. » ou « Le fichier est vide. »              |
| Un classeur Excel doit être valide.                            | Éviter les fichiers piégés.           | « Ce fichier n’est pas un classeur Excel valide. », « Classeur vide. », « Classeur trop volumineux. » |

## Si ça ne marche pas

- Les colonnes ne sont pas reconnues : passez en « Fichier libre » et renommez les en-têtes comme indiqué, ou vérifiez qu’il s’agit bien d’un export Epicerio.
- Beaucoup d’erreurs : voir [Règles et contrôles des imports](aide:regles-et-controles-des-imports).
