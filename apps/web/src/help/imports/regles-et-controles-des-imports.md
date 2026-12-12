---
title: Règles et contrôles des imports
module: stats
roles: [PRODUITS, ADHERENTS]
rules: [R-IMP-01, R-IMP-02, R-IMP-04]
related: [assistant-d-import, importer-des-produits, importer-des-membres, annuler-une-action]
order: 40
updated: 2026-12-12
---

## À quoi ça sert

Cette page rassemble les contrôles de l’import, avec les messages mot pour mot. Les détails par type sont dans [Importer des produits](aide:importer-des-produits) et [Importer des membres](aide:importer-des-membres).

## Règles et contrôles

| Règle                                                          | Pourquoi                                       | Ce que vous verrez                                                                            |
| -------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Le fichier fait 10 Mo au plus, au format .csv, .txt ou .xlsx.  | Protéger le serveur.                           | Un refus du fichier.                                                                          |
| L’accent d’un fichier ancien est lu correctement.              | Les fichiers anciens ne sont pas en UTF-8.     | Le texte est décodé en Windows-1252 quand ce n’est pas de l’UTF-8.                            |
| Le séparateur (point-virgule, virgule, tabulation) est deviné. | Les tableurs français utilisent « ; ».         | Rien à régler.                                                                                |
| Les nombres s’écrivent à la française.                         | « 1 234,56 € » est compris.                    | Les espaces, le « € » et la virgule sont acceptés.                                            |
| Une ligne en erreur n’empêche pas les autres.                  | Ne pas bloquer un gros fichier pour une ligne. | La ligne est affichée en « Erreur » avec son message ; elle est ignorée à l’application.      |
| Seuls les droits de la personne comptent.                      | Le serveur vérifie, pas l’écran.               | Un refus si vous n’avez pas le rôle (Produits pour les produits, Adhérents pour les membres). |
| Tout import est une seule opération.                           | Éviter un import à moitié fait.                | Soit tout est appliqué, soit rien.                                                            |
| Tout import est journalisé.                                    | Savoir qui a importé quoi.                     | Une ligne dans l’historique des imports et une action « import » dans le journal d’audit.     |

Les messages d’erreur de ligne sont : « Code produit manquant. », « Nom manquant. », « Prix de vente invalide. », « Prix d’achat invalide. », « Prix de vente négatif. », « Code en double dans le fichier. », « Colonne « alimentaire » : répondez oui ou non. », « Allergène inconnu : … » pour les produits ; « Nom ou prénom manquant. », « Nom ou prénom trop long. », « Courriel invalide. », « Téléphone trop long. », « Identifiant invalide (lettres, chiffres, _ . - seulement). », « Solde invalide. », « Courriel ou identifiant en double dans le fichier. », « Courriel ou identifiant déjà utilisé. », « Solde différent d’une autre ligne du même foyer (ligne N). » pour les membres.

## Si ça ne marche pas

- Un import appliqué par erreur : l’Administration peut chercher sa ligne dans le [journal d’audit](aide:journal-d-audit) et voir ce qui s’annule, voir [Annuler une action](aide:annuler-une-action).
- Pour corriger un produit ou un membre à la main, utilisez directement sa fiche.
