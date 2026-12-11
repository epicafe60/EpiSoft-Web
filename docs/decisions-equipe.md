# Décisions de l'équipe de l'Épicafé

Réponses de l'équipe (transmises par la responsable du projet) aux questions ouvertes, le 15 novembre 2026. Elles guident ce qu'on construit, et surtout ce qu'on **ne construit pas**.

## Principe

L'outil ne cherche pas à anticiper tous les scénarios. La boutique a ouvert le 14 février 2026 : l'équipe de bénévoles est petite, et elle veut garder de la vigilance humaine à l'usage. On ne code pas de brique pour des usages ou des personnes qui n'existent pas encore. Avant d'ajouter un calcul automatique, un avertissement, un contrôle ou un module, on vérifie que l'équipe l'a demandé.

> **Mise à jour du 15 novembre 2026 (propriétaire du projet) : la décision « Prix d'achat et TVA : saisis, jamais calculés » ci-dessous est REMPLACÉE** pour des raisons de conformité (TVA, plan comptable, loi anti-fraude TVA). Désormais, c'est le serveur qui garantit la cohérence : une TVA de fiche produit doit valoir PA HT × taux (à 1 centime près) ; une facture fournisseur est ventilée par taux (0, 2,1, 5,5, 10, 20 %), son HT, sa TVA et son TTC sont des sommes calculées, et une ligne dont la TVA s'écarte de plus de 2 centimes de HT × taux est refusée avec un message clair ; la TVA incluse dans un ticket est calculée par taux (jamais ligne par ligne). Le régime de TVA (assujetti, franchise en base art. 293 B, exonéré art. 261) est un paramètre daté, voir l'ADR 0016. Le reste du document (réception, modules à ne pas construire, consommation interne) reste valable.

> **Décidé le 2026-12-11 (propriétaire du projet, signalement SIG-0026) : la TVA n'est plus jamais saisie ni ajustée, elle est calculée et contrôlée.** Le « ajustable d'un centime » du 28/11 est retiré. Fiche produit : le montant de TVA est en lecture seule, calculé par l'unique calcul (`vat.ts`, HT × taux) ; on saisit le PA HT (la TVA et le PA TTC se remplissent) ou le PA TTC d'un ticket de caisse (le PA HT et la TVA s'en déduisent). Le serveur refuse tout montant de TVA qui n'est pas exactement celui du calcul (plus de tolérance) ; un PA TTC saisi au centime est comparé au centime. Réception : trois montants liés par ligne (PA HT, PA TTC unitaire, total TTC de la ligne) ; le TTC saisi fait foi au centime et il est enregistré (`goods_receipt_line.line_incl`, migration 0050) : HT = TTC ÷ (1 + taux), TVA = TTC − HT, de sorte que le total retombe sur le ticket. Les factures fournisseurs gardent leur tolérance de 2 centimes par ligne : ce sont des documents externes, avec leurs propres arrondis.

> **Précisé le 2026-11-28 (signalements SIG-0002 et SIG-0005)** : sur la fiche produit, la TVA et le PA TTC se remplissent d'après le PA HT et le taux. La personne peut les ajuster dans la tolérance d'un centime. (Retiré le 2026-12-11 : voir la décision ci-dessus.)

> **Précisé le 2026-12-05 (signalement SIG-0013)** : la cagnotte d'un foyer est le solde **recalculé à partir de ses versements et de ses tickets**, pas le solde `ADHSOLDE` de l'ancien logiciel, que l'équipe juge erroné. Le rapport d'import liste les foyers où les deux diffèrent ; le trésorier les valide.

## Décisions

### Prix d'achat et TVA : saisis, jamais calculés (REMPLACÉ le 15 novembre 2026, voir ci-dessus et ADR 0016)

- **Fiche produit** : le PA HT, le montant de TVA (en €) et le PA TTC sont trois champs libres. L'outil ne les calcule pas et n'en recalcule aucun quand on en modifie un autre. (Le logiciel précédent avait une boucle de bug à cet endroit.) Si une suggestion de calcul existe un jour, la personne doit pouvoir l'écraser.
- **Saisie d'une facture fournisseur** : montant total HT, montant de la TVA et montant total TTC, en €, sont trois champs libres. Un même fournisseur facture plusieurs taux de TVA (5,5 %, 20 %…) sur une même facture : le détail par taux n'est pas saisi.
- **Pas d'avertissement ni de blocage** en cas d'écart d'arrondi entre HT, TVA et TTC.
- **Pas de case « remise »** sur la facture pour l'instant : à rediscuter après une année de gestion comptable par la nouvelle équipe.
- **Fournisseur payé « à réception fin de mois »** : case sur la fiche fournisseur ; la facture est alors à payer à la fin du mois où elle est saisie (le rappel « à payer » apparaît à ce moment).

### Réception d'une commande

Le prix d'achat de la fiche produit **n'est pas mis à jour automatiquement** à la réception : la vigilance des bénévoles est voulue, et une alerte de la machine la ferait baisser.

**Précisé le 2026-11-15 par le propriétaire**, à la manière des outils du marché (Odoo, Dolibarr, Zoho) :

- Modifier le prix unitaire dans une commande ne change que la ligne de commande (celle qui est imprimée) : jamais la fiche produit.
- L'écran de réception montre, par ligne, le prix de la fiche, le prix commandé et le prix reçu, et met l'écart en évidence (montant et %). Une case « Mettre à jour la fiche produit », **décochée par défaut**, met la fiche à jour (HT, TVA et TTC cohérents avec le taux du produit) ; sans case cochée la fiche n'est pas touchée. Le serveur applique la même règle.
- Le coût réel reste toujours sur la ligne de réception et sur le mouvement de stock, quelle que soit la case.
- L'écran affiche l'effet du nouveau prix d'achat sur la marge.
- **Précisé le 2026-11-28 (signalement SIG-0003)** : si la fiche ainsi modifiée (prix d'achat ou prix de vente) se vend sous le prix d'achat, un motif est exigé et conservé dans le journal, comme sur la fiche produit (art. L442-5 du Code de commerce). Le serveur applique la règle.

### À ne pas construire pour l'instant

- Import de PDF (factures, relevés), gabarits par fournisseur, validation avant enregistrement.
- Lecture de documents par une IA : **non**, tout reste sur le serveur, en attendant que l'équipe sache reconstituer son premier bilan de clôture.
- Module de frais de fonctionnement, classement automatique des opérations bancaires à l'import d'un relevé, notes de frais, répartition de TVA par taux sur les frais.
- Traitement comptable de la consommation interne.
- Les factures fournisseur sont chargées **par des personnes**, c'est leur travail.

Toute réflexion sur le module comptable (TVA récupérable, comptes, répartition par taux) attend que la nouvelle équipe comptable existe : on ne la devine pas à sa place.

### Consommation interne (café, jus de pomme des caissiers)

Elle se faisait par une vente sur l'adhérent « Epicafé Épicerie ». Un motif « consommation interne » avec un total mensuel dans les statistiques est acceptable s'il est simple ; sinon on laisse tel quel.

### À conserver

Distinguer les frais des achats de marchandises dans les statistiques et les exports : oui, évidemment.

## Décisions du 2026-12-11 (signalements SIG-0015, 0017, 0023, 0025)

- **Lot et DLC à la réception (SIG-0015, SIG-0025)** : un réglage par produit « marquage fournisseur » (lot et DLC imprimés). Activé par défaut pour les produits préemballés, il reste obligatoire. Désactivé (pain, boulangerie, vrac), le serveur crée un lot automatique (date de réception + fournisseur) : la traçabilité « un cran en amont » est conservée sans saisie. Règle appliquée par le serveur. Les points de droit (dispense de date des produits de boulangerie consommés sous 24 h, UE 1169/2011 annexe X) sont à confirmer.
- **Livraison différente de la commande (SIG-0023)** : les quantités reçues sont libres, y compris en plus. Le serveur demande une confirmation explicite et met le bon de commande à jour ; lot et DLC se saisissent sur la même ligne.
- **Adresse d'envoi des bons de commande (SIG-0017)** : un réglage « adresse d'envoi des commandes », positionné sur pro.epicafe@gmail.com. La clé d'envoi doit être fournie au serveur ; les e-mails restent désactivés en production tant que l'équipe ne les réactive pas.
- **Filtre des adhésions (SIG-0020)** : à préciser avec l'équipe ; proposition de départ : à jour, échue, jamais adhéré, échéance avant une date.

### Mise en œuvre (2026-12-11, suite)

- **Adresse d'envoi des commandes (SIG-0017)** : les bons de commande partent d'une boîte propre, configurée sur le serveur par `SMTP_ORDERS_USER`, `SMTP_ORDERS_PASSWORD` et `SMTP_ORDERS_FROM` (même serveur SMTP que `SMTP_HOST`, mot de passe d'application de la boîte pro.epicafe). Sans ces trois variables, les commandes partent de la boîte commune comme avant. Les mots de passe restent dans `/etc/episoft/api.env`, jamais dans l'écran de réglages.
- **Livraison en plus (SIG-0023)** : à la réception, une quantité supérieure au reste attendu déclenche l'avertissement « La commande sera mise à jour » ; la case « J'ai vérifié… » vaut confirmation. La quantité commandée de la ligne et les totaux de la commande suivent ce qui a été reçu.
- **Filtre des adhésions (SIG-0020) et référents (SIG-0014)** sur la liste des membres : adhésion à jour / échue / jamais adhéré, échéance avant une date, référents de foyer seulement. Les filtres des listes membres et produits sont conservés pendant la session (SIG-0018).
- **Saisie des quantités (SIG-0019)** : un champ numérique sélectionne son contenu quand il prend le focus.
- **PA TTC sur l'écran de commande (SIG-0026)** : le PA TTC unitaire et le PA HT unitaire se calculent l'un l'autre, la TVA est toujours calculée.
