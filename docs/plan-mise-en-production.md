# Plan de mise en production : dernière version et lancement simulé

> **Obsolète depuis le 2026-12-11.** Le propriétaire a décidé que la version web est la référence : il n'y a plus de reprise de l'ancien logiciel ni de bascule de base. La base de production contient des données réelles qui ne sont jamais écrasées, et les changements de schéma s'appliquent en place (migrations Drizzle, toujours après une sauvegarde `pg_dump`). Ce document n'est gardé que pour mémoire.

Rédigé le 2026-11-29. Chaque action sur le serveur demande l'accord du responsable, **à chaque fois**.

## 1. Objectif

1. Mettre en ligne la dernière version de `main`, celle qui contient l'outil de reprise (**sans migration**).
   Son commit est noté `$COMMIT` ci-dessous.
2. **Simuler le lancement** : repartir des données actuelles de l'ancien logiciel (MariaDB), comme au jour
   de l'ouverture, en gardant ce qui n'existe que dans EpiSoft-Web, en premier lieu les signalements.

La même procédure servira au lancement réel.

## 2. Règle absolue : la MariaDB n'est que lue

- L'import n'envoie que des `SELECT` ; le code refuse toute autre requête et la session est en lecture seule.
- On ne redémarre pas MariaDB, on ne change ni sa configuration ni ses comptes, on n'y crée rien.
- L'import lit table après table, sans photo figée : il se lance **boutique fermée**, personne ne saisissant
  dans l'ancien logiciel.

## 3. Principe : une base neuve à côté, puis un échange de noms

On ne vide pas la base actuelle et on n'importe pas par-dessus : les essais (tickets, caisses, journal
scellé) se mêleraient à la comptabilité, et l'historique est protégé contre l'effacement.

1. Créer une base neuve `episoft_sim`, au même schéma.
2. Y importer l'ancien logiciel.
3. Y recopier, depuis la base actuelle, ce qui est nouveau.
4. La contrôler **à côté** de la production, sans la toucher.
5. Échanger les noms : l'actuelle devient `episoft_avant_AAAAMMJJ`, la neuve devient `episoft`.

Le retour arrière consiste à échanger les noms dans l'autre sens. La base actuelle n'est jamais modifiée.

## 4. Décisions (prises le 2026-11-29)

| # | Question | Décision |
|---|---|---|
| D1 | Une vente réelle a-t-elle été encaissée uniquement dans EpiSoft-Web ? | **Non, que des essais** ; les ventes réelles sont dans l'ancien logiciel. |
| D2 | Garder les produits et fiches créés ou modifiés dans EpiSoft-Web ? | **Non, l'ancien logiciel fait foi.** Le rapport de reprise en donne la liste. |
| D3 | Garder les réglages, modèles, comptes et mots de passe ? | **Oui.** |
| D4 | La simulation remplace-t-elle `epicafe.ddns.net` ? | **Oui**, après le contrôle à côté (étape 5). |
| D5 | Envoi des courriels pendant la simulation | **Désactivé.** |

## 5. Ce qui est repris, conservé ou abandonné

| Origine | Contenu |
|---|---|
| **Repris de l'ancien logiciel** | Communes, foyers, adhérents, rôles, connexions, fournisseurs, catalogue et images, stock, adhésions, paiements, cagnottes, tickets et sessions, commandes, réceptions, factures, inventaires, comptabilité, régime de TVA (« exonéré » par défaut), fond de caisse |
| **Conservé d'EpiSoft-Web** | **Signalements et leurs échanges**, avec leur numérotation (`SIG-…` continue) ; réglages (sauf le fond de caisse, repris) ; modèles de courriels et de documents et leurs images ; identifiants, mots de passe, codes caissier, consentements ; **tous les rôles des comptes** (ceux que donne l'ancien logiciel s'ajoutent) ; types d'adhésion et leur tarif ; comptes créés seulement dans EpiSoft-Web ; communes ajoutées dans EpiSoft-Web |
| **Abandonné** (reste dans l'ancienne base) | Tickets, sessions, mouvements, commandes, factures et écritures d'essai ; journal fiscal et clôtures d'essai ; postes de caisse déclarés ; journal des actions ; courriels en attente ; journaux techniques |

À savoir :

- Les identifiants internes changent. Les signalements gardent leur texte et leur auteur, mais le lien vers
  « l'écran » d'une fiche précise ne mène plus à la bonne page.
- Le journal fiscal repart de zéro. Ce n'est acceptable **que** parce qu'aucune vente réelle n'y est
  enregistrée (D1). Après le lancement réel, cette procédure ne doit plus jamais être appliquée.

## 6. Étapes

### Étape 1 : mettre en ligne la dernière version (indépendante, sans risque pour les données)

Boutique fermée, hors de la sauvegarde de 21 h.

```
# poste de développement
git archive --format=tar --prefix=src.new/ $COMMIT | ssh … episoft@epicafe.ddns.net 'cd /opt/episoft-web && rm -rf src.new && tar -x'
# serveur : construire à côté, le service tourne toujours
cd /opt/episoft-web/src.new && export PATH=/opt/node/bin:$PATH
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @episoft/web build && corepack pnpm --filter @episoft/api build
# sauvegarde, bascule, redémarrage
sudo -u postgres pg_dump -Fc episoft -f /var/backups/episoft/pre-deploy-$COMMIT-$(date +%Y%m%d-%H%M).dump
sudo systemctl stop episoft-web
sudo bash -c 'cd /opt/episoft-web && mv src src.prev-b58f2fa && mv src.new src && chown -R episoft:episoft src'
sudo systemctl start episoft-web
/opt/node/bin/node /opt/episoft-web/src/deploy/smoke.mjs https://epicafe.ddns.net
```

Puis recharger chaque caisse. Retour arrière : arrêter, remettre `src.prev-b58f2fa`, redémarrer.

### Étape 2 : l'outil de reprise des nouveautés (**écrit**, à livrer par PR)

`pnpm carry-over --from <base actuelle> --to <base neuve> [--dry-run] [--keep-emails]`
(`packages/db/src/carry-over/`) :

- lit la base actuelle en lecture seule, écrit la neuve en une seule transaction ;
- rapproche les personnes par leur numéro de l'ancien logiciel ; crée les comptes propres à EpiSoft-Web,
  avec un nouveau numéro si le leur est pris ;
- recopie les éléments « conservés » du tableau ci-dessus, et rien d'autre (liste fermée par table, qu'un
  test impose pour toute table ajoutée au schéma) ;
- désactive l'envoi des courriels dans la base neuve, sauf `--keep-emails` ;
- écrit un rapport dans `exports/` : comptages, points à lire, produits qui diffèrent (non recopiés) ;
- refuse une base cible sans import, déjà utilisée, ou déjà complétée.

**Rôles.** Un compte garde tous ses accès. Le rapport signale chaque rôle que l'ancien logiciel ne donne
pas : à relire par un administrateur (Administration › Utilisateurs). Au premier essai, la règle inverse
retirait 44 rôles donnés à des bénévoles.

### Étape 3 : répétition complète sur le poste de développement

**Déjà joué le 2026-11-29**, sur des copies locales (base de production du 22/11, import de l'ancien
logiciel antérieur) : reprise en 4 secondes, 13 mots de passe, 2 comptes propres à EpiSoft-Web, 66 rôles,
113 consentements, 38 produits différents (non recopiés), contrôles à **0 erreur** et 329 avertissements.
Les signalements, tous postérieurs à cette copie, n'y figuraient pas (couverts par le test automatique).

Un doublon à régler avec l'équipe : **Karine FRANCOIS** a une fiche de l'ancien logiciel (n° 123, avec un
identifiant) et une seconde créée dans EpiSoft-Web (n° 129, qui porte la plupart des rôles).

**Reste à jouer** avec des données fraîches : une copie du jour de la base de production (`pg_dump` en
lecture seule) et un import neuf, ce qui demande un accès en lecture à la MariaDB (sur le réseau de la
boutique ; ne pas ouvrir le port 6382 sur la box).

1. Restaurer la copie dans `episoft_actuelle`.
2. Créer `episoft_sim`, appliquer les migrations.
3. `pnpm legacy:migrate --dry-run`, lire le rapport d'anomalies, puis sans `--dry-run`.
4. `pnpm carry-over --from episoft_actuelle --to episoft_sim --dry-run`, puis réel.
5. Contrôles (section 7). Mesurer la durée de l'import.

**Ne pas passer à la suite tant qu'un contrôle bloquant échoue.**

### Étape 4 : construire la base neuve sur le serveur

Rien n'est coupé. Prérequis : la version avec l'outil de reprise est en ligne (comme à l'étape 1), et un
fichier `/etc/episoft/legacy.config` (root, mode 600) avec `LHostName=127.0.0.1`, `LPort=6382`, `UserName`,
`Password`, recopiés de la configuration de l'ancien logiciel. **[à confirmer]** : sa présence éventuelle sur
le serveur depuis le premier import.

```
# même encodage et même tri que la base « episoft » (à lire avec : sudo -u postgres psql -l)
sudo -u postgres createdb -O episoft_owner -T template0 -E UTF8 --lc-collate=C.UTF-8 --lc-ctype=C.UTF-8 episoft_sim
sudo -u postgres psql -d episoft_sim -v ON_ERROR_STOP=1 \
  -c "revoke all on database episoft_sim from public" -c "revoke all on schema public from public" \
  -c "create schema app authorization episoft_owner"
sudo bash -c 'cd /opt/episoft-web/src && export PATH=/opt/node/bin:$PATH
  set -a; . /etc/episoft/migrate.env; set +a
  SIM="${MIGRATION_DATABASE_URL%/episoft}/episoft_sim"
  MIGRATION_DATABASE_URL="$SIM" corepack pnpm --filter @episoft/db migrate'
# droits des rôles sur la base neuve (le mot de passe vide effacerait celui du propriétaire : garde)
sudo bash -c 'pw=$(sed -n "s#^MIGRATION_DATABASE_URL=postgresql://episoft_owner:\([^@]*\)@.*#\1#p" /etc/episoft/migrate.env)
  [ -n "$pw" ] || { echo "mot de passe introuvable : arrêt"; exit 1; }
  { printf "\\\\set owner_pw %s\n" "'"'"'$pw'"'"'"; cat /opt/episoft-web/src/deploy/db/split-roles.sql; } \
  | sudo -u postgres psql -d episoft_sim -v ON_ERROR_STOP=1 -X -q -f -'
# import (essai puis réel), boutique fermée
sudo bash -c 'cd /opt/episoft-web/src && export PATH=/opt/node/bin:$PATH
  set -a; . /etc/episoft/migrate.env; set +a
  export DATABASE_URL="${MIGRATION_DATABASE_URL%/episoft}/episoft_sim"
  corepack pnpm --filter @episoft/db legacy --local --config /etc/episoft/legacy.config --dry-run'
#   relire le rapport dans exports/, puis relancer sans --dry-run
# reprise des nouveautés (essai, lire le rapport, puis sans --dry-run)
sudo bash -c 'cd /opt/episoft-web/src && export PATH=/opt/node/bin:$PATH
  set -a; . /etc/episoft/migrate.env; set +a
  DATABASE_URL="$MIGRATION_DATABASE_URL" corepack pnpm --filter @episoft/db carry-over --from episoft --to episoft_sim --dry-run'
```

Après la reprise, vérifier que l'envoi des courriels est **désactivé** dans la base neuve (D5) avant de
démarrer quoi que ce soit dessus.

**Joué sur le serveur le 2026-11-29** : import en 162 s, reprise ensuite, comparaisons identiques à la répétition,
contrôles à 0 erreur. `/etc/episoft/legacy.config` existe désormais. Rapports dans `/var/lib/episoft/reprise/`.

- Droits : ajouter `grant connect on database episoft_sim to episoft_app, episoft_ro` à la création de la base.
- **Règles bancaires** : l'import prend désormais le fichier indiqué par `--models FICHIER` (par exemple
  `/var/lib/episoft/Models.txt`), au lieu de chercher un chemin Windows.
- **Cagnottes** : les soldes sont ceux recalculés à partir des tickets, sans correction de reprise (décision du
  2026-12-05). Le rapport d'import liste les foyers qui diffèrent de `ADHSOLDE`, pour le trésorier.
- **Avant de rouvrir** : relire les réglages de la caisse repris de la base précédente. Le 5/12, « Vente aux
  non-adhérents » était désactivé et masquait le bouton « Adhésion de passage » (SIG-0011).

### Étape 5 : contrôle à côté de la production

Une seconde instance sur le port 3001, sur la base neuve, jointe par un tunnel SSH. La production ne change
pas.

```
cd /opt/episoft-web/src/apps/api
set -a; . /etc/episoft/api.env; set +a
DATABASE_URL="${DATABASE_URL%/episoft}/episoft_sim" API_PORT=3001 /opt/node/bin/node dist/server.js
# sur le poste : ssh -L 3001:127.0.0.1:3001 …  puis http://localhost:3001
```

**[à confirmer en répétition]** : la connexion à travers le tunnel (cookie sécurisé, adresse déclarée).
L'équipe contrôle (section 7), puis on arrête l'instance (Ctrl+C).

### Étape 6 : bascule

Boutique fermée, hors de 21 h. **Avant** :

1. Chaque caisse est en ligne et n'a **aucune opération en attente** ; les sessions sont fermées.
2. Dans l'application actuelle : exporter l'archive fiscale (Comptabilité › Clôtures Z) et la ranger.
3. Si des données ont changé dans l'ancien logiciel ou si un signalement a été ajouté depuis l'étape 4 :
   supprimer `episoft_sim` et rejouer l'étape 4.

```
D=$(date +%Y%m%d)
sudo -u postgres pg_dump -Fc episoft -f /var/backups/episoft/pre-bascule-$D.dump
sudo -u postgres pg_restore -l /var/backups/episoft/pre-bascule-$D.dump | tail -3
sudo systemctl stop episoft-web
sudo -u postgres psql -v ON_ERROR_STOP=1 -c "alter database episoft rename to episoft_avant_$D" \
  -c "alter database episoft_sim rename to episoft"
sudo systemctl start episoft-web
/opt/node/bin/node /opt/episoft-web/src/deploy/smoke.mjs https://epicafe.ddns.net
```

Copier la sauvegarde hors du serveur (le disque externe n'est pas monté à ce jour).

**Ensuite, sur chaque caisse** : vérifier une dernière fois qu'aucune opération n'est en attente, se
reconnecter et déclarer le poste. Depuis la version qui nomme la base du serveur (SIG-0010), la caisse recharge
**d'elle-même** tout son catalogue quand la base change et abandonne ses tickets en cours ; seules les
opérations déjà enregistrées mais pas envoyées sont gardées (le serveur les refusera si elles nomment des
produits de l'ancienne base). Sur une caisse plus ancienne que cette version, effacer d'abord les données du
site dans le navigateur.

## 7. Contrôles avant de valider

| Contrôle | Attendu | Bloquant |
|---|---|---|
| Rapport d'import | Comptages égaux à la source, anomalies relues | Oui |
| Adhérents, foyers, produits, fournisseurs | Mêmes nombres que l'ancien logiciel | Oui |
| Total des cagnottes et trois foyers choisis par l'équipe | Égaux au recalcul du rapport d'import ; écarts avec `ADHSOLDE` validés par le trésorier | Oui |
| Ventes et encaissements du dernier mois | Égaux à l'ancien logiciel | Oui |
| Balance comptable de l'exercice | Équilibrée, soldes comparés | Oui |
| Stock de dix produits | Égal à l'ancien logiciel | Oui |
| Signalements | Tous présents, avec auteurs, échanges et statuts | Oui |
| Connexion d'un administrateur et d'un caissier | Mot de passe inchangé | Oui |
| Administration › Contrôles | 0 erreur ; avertissements relus | Oui pour les erreurs |
| Envoi des courriels | Désactivé | Oui |
| Vente d'essai en ligne et hors ligne | Ticket scellé | Oui |

La vente d'essai laisse un ticket dans la base basculée : acceptable pour une simulation, à ne pas faire sur
la base du lancement réel avant de l'avoir validée comme vraie vente.

## 8. Retour arrière

```
sudo systemctl stop episoft-web
sudo -u postgres psql -v ON_ERROR_STOP=1 -c "alter database episoft rename to episoft_sim_ecartee" \
  -c "alter database episoft_avant_AAAAMMJJ rename to episoft"
sudo systemctl start episoft-web
```

Les caisses sont de nouveau à remettre à zéro. Les signalements saisis pendant la simulation restent dans la
base écartée : les reporter à la main ou rejouer la reprise.

## 9. Du lancement simulé au lancement réel

- Garder `episoft_avant_…` au moins un mois, puis décider (elle contient des données personnelles).
- Pendant la simulation, **la boutique continue d'encaisser dans l'ancien logiciel**. Ce qui est saisi dans
  EpiSoft-Web sera effacé au lancement réel, sauf les signalements et les réglages : le dire aux bénévoles.
- Au lancement réel : rejouer les étapes 4 à 6 le jour même, **réactiver l'envoi des courriels** dans
  Administration › Paramètres (la base de la simulation les a désactivés), puis cesser toute saisie dans
  l'ancien logiciel. C'est le **point de non-retour** : dès la première vraie vente, la base ne
  se remplace plus.
- Avant ce jour-là : décider de la clôture automatique (`FISCAL_AUTOCLOSE=false` aujourd'hui ; l'activer
  clôturerait d'un coup tout l'historique repris), faire valider le régime de TVA par l'expert-comptable,
  ranger la clé de scellement hors du serveur et rétablir la copie des sauvegardes hors du serveur.
