# Plan : héberger EpiSoft-Web sur un VPS

Rédigé le 2026-12-06. **Projet, rien n'est commandé ni installé.** Chaque action sur le MinisForum demande
l'accord du responsable, **à chaque fois**. Les tarifs sont des ordres de grandeur à revérifier chez
l'hébergeur au moment de commander.

## 1. Pourquoi, et pourquoi maintenant

Le MinisForum fait tout : l'application, PostgreSQL, les sauvegardes, la MariaDB de l'ancien logiciel, le FTP.
Son système tient sur une carte eMMC de 53 Go, la sauvegarde sur disque externe est en panne depuis le 18/11
et l'accès public passe par un DNS dynamique (`epicafe.ddns.net`) et des ports ouverts sur la box.

Un VPS apporte : une adresse IP fixe, un hébergement hors du local (courant, box, matériel), des instantanés
de l'hébergeur, et une copie de sauvegarde réellement hors site.

**Le bon moment est avant le vrai lancement.** Les données saisies dans EpiSoft-Web depuis la mise en ligne
sont des essais ; la reprise de l'ancien logiciel (`legacy` + `carry-over`) se refait à volonté. On peut donc
construire le VPS, répéter, puis faire le lancement réel directement dessus, sans « déménagement » de données
réelles.

## 2. Ce qui ne change pas

- Même pile : Node 22, PostgreSQL 17 installé sur la machine, unité systemd `episoft-web`, Caddy en HTTPS.
  Pas de Docker (les fichiers `docker/` restent pour le développement).
- Mêmes scripts : `deploy/db/backup.sh`, `restore-test.sh`, `split-roles.sql` avec `PG_MODE=native`.
- Même procédure de livraison : `git archive` du commit, `pnpm install --frozen-lockfile`, construction,
  redémarrage. Voir `docs/deploiement-jour-j.md` et `docs/maintenance.md`.
- La caisse hors ligne continue de fonctionner si le serveur est indisponible quelques heures.

## 3. Règles absolues

- **La MariaDB de l'ancien logiciel n'est que lue**, jamais exposée sur Internet, jamais copiée sur le VPS
  (elle contient des données de l'ancienne boutique ; seule la reprise la lit, par un tunnel SSH).
- Rien n'est modifié sur `C:\Datas\Dev\Episoft` ni sur la MariaDB. Le MinisForum reste en service comme
  secours jusqu'à la fin du plan.
- Aucun secret dans git ni dans une commande en argument (entrée standard ou fichier en mode 600).

## 4. Décisions à prendre avant de commander

| # | Question | Proposition |
|---|---|---|
| V1 | Hébergeur | **Européen** (RGPD : adhérents, adresses, cagnottes) : Hetzner (Allemagne/Finlande), OVHcloud (France), Scaleway (France). Choisir un centre de données dans l'UE. |
| V2 | Taille | 2 vCPU, 4 Go de RAM, 40 à 80 Go de disque SSD. La base fait quelques centaines de Mo (ADR 0017). |
| V3 | Système | Debian 13, comme le MinisForum, pour garder les mêmes commandes. |
| V4 | Instantanés de l'hébergeur | Oui (1 à 3 €/mois) : ils complètent, sans remplacer, les sauvegardes chiffrées. |
| V5 | Copie de sauvegarde hors du VPS | Stockage objet ou serveur distinct, **chiffré avec `age`** (`BACKUP_AGE_RECIPIENT`, voir `docs/maintenance.md`). Le disque externe du MinisForum peut rester une copie de plus. |
| V6 | Nom de domaine | Un nom au nom de l'association (10 à 15 €/an), plutôt que `epicafe.ddns.net`. |
| V7 | Qui administre | Une personne nommée : mises à jour de sécurité, renouvellement des clés, surveillance. |

**Coût estimé** : VPS 5 à 10 €/mois, instantanés 1 à 3 €/mois, stockage de sauvegarde 1 à 5 €/mois, domaine
10 à 15 €/an. **Environ 10 à 20 €/mois en tout.**

## 5. Étapes

Chaque étape a un contrôle ; on ne passe à la suivante que s'il est bon.

### Étape 1 : commander et sécuriser le VPS

1. Commander le VPS (Debian 13, centre de données dans l'UE), y déposer la **clé SSH** du développeur à la
   création (pas de mot de passe root).
2. Créer le compte `episoft` (sans mot de passe Linux), lui donner `sudo` le temps de l'installation.
3. `/etc/ssh/sshd_config` : `PasswordAuthentication no`, `PermitRootLogin no`. Garder une session ouverte
   pendant le test de la nouvelle configuration.
4. Pare-feu (ufw ou nftables) : **seuls 22, 80 et 443 entrants** ; PostgreSQL (5432) jamais ouvert.
5. `unattended-upgrades` pour les correctifs de sécurité ; `fail2ban` sur SSH.
6. Fuseau horaire `Europe/Paris`, `chrony` pour l'heure (les tickets sont scellés et horodatés).

**Contrôle** : connexion par clé seulement ; `nmap` depuis l'extérieur ne voit que 22, 80, 443.

### Étape 2 : installer la pile

1. PostgreSQL 17 (dépôt PGDG), écoute en local seulement (`listen_addresses = 'localhost'`). Régler selon la
   RAM : `shared_buffers` à 1 Go environ pour 4 Go.
2. Node 22 dans `/opt/node`, comme sur le MinisForum ; `corepack` et des raccourcis `pnpm` dans `~/bin`
   (turbo exige `pnpm` dans le PATH).
3. Caddy en HTTPS automatique pour le nom de domaine, proxy vers `127.0.0.1:3000`. Reprendre la structure de
   `docker/Caddyfile` **[à confirmer : le Caddyfile de production du MinisForum n'a pas été relu]**.
4. Arborescence : `/opt/episoft-web/src` (code), `/etc/episoft/` (réglages, mode 600 pour root), unité
   systemd `episoft-web` calquée sur celle du MinisForum (**[à relire sur le serveur, avec accord]** :
   utilisateur `episoft`, `ProtectSystem=full`, `WEB_DIST` et `MIGRATIONS_DIR` dans `/opt/episoft-web/src/…`).
5. Rôles PostgreSQL : `episoft_owner` (migrations), `episoft_app`, `episoft_ro`, par `deploy/db/split-roles.sql`.
   Mots de passe neufs, générés sur le VPS, jamais ceux du MinisForum.
6. `api.env` neuf : `DATABASE_URL`, secret de session, `FISCAL_SEAL_KEY` (**la même clé que celle gardée dans
   le gestionnaire de mots de passe**, sinon les signatures d'un journal déjà scellé deviennent invérifiables),
   `FISCAL_AUTOCLOSE=false` tant que la décision n'est pas prise.

**Contrôle** : `systemctl is-active postgresql caddy` ; `psql` se connecte avec `episoft_app` ; le port 5432
est fermé de l'extérieur.

### Étape 3 : livrer l'application

Procédure habituelle (voir `docs/deploiement-jour-j.md`) : `git archive $COMMIT` vers le VPS,
`pnpm install --frozen-lockfile`, `pnpm build`, migrations, démarrage, attendre « Server listening »
(environ 15 s), puis `deploy/smoke.mjs`.

**Contrôle** : l'écran de connexion répond en HTTPS sur le nom de domaine ; Administration › Contrôles
entièrement vert.

### Étape 4 : sauvegardes avant tout le reste

1. `/etc/episoft/backup.env` : `PG_MODE=native`, `BACKUP_API_URL`, `BACKUP_REPORT_TOKEN`,
   `BACKUP_AGE_RECIPIENT` (clé publique `age`, la clé privée **hors du VPS**, deux exemplaires), destination
   hors site (`BACKUP_RSYNC_DEST` ou `BACKUP_RCLONE_DEST`).
2. Installer et activer les minuteurs `episoft-backup.timer` et `episoft-restore-test.timer`.
3. Lancer une première sauvegarde à la main et **restaurer cette copie chiffrée sur un autre poste** (essai
   complet de `docs/maintenance.md`, « Restore from an encrypted copy »).

**Contrôle** : Surveillance › Sauvegardes indique « copiée hors du serveur » ; le test de restauration passe.
**Sans cette étape verte, on ne lance pas la suite.**

### Étape 5 : accès à l'ancienne base pour la reprise

La reprise (`legacy`, puis `carry-over`) lit la MariaDB du MinisForum, qui n'est pas joignable depuis Internet.
Deux façons, par ordre de préférence :

1. **Reprise depuis le poste de développement** : on construit la base neuve en local (comme pour nos
   répétitions : tunnel SSH vers `127.0.0.1:6382` du MinisForum), puis on la **restaure sur le VPS**
   (`pg_dump -Fc` puis `pg_restore`, avec `--no-owner`). Aucun accès du VPS vers le MinisForum.
2. Reprise lancée sur le VPS, avec un tunnel SSH ouvert depuis le VPS vers le MinisForum par une clé dédiée,
   **retirée le jour même**.

Dans les deux cas, `/etc/episoft/legacy.config` n'est jamais copié sur le VPS plus longtemps que nécessaire
(root, mode 600, supprimé après la reprise).

### Étape 6 : répétition complète

Rejouer sur le VPS, sur une base `episoft_sim`, la procédure de `docs/plan-mise-en-production.md`
(import, report de ce qui est nouveau, contrôles, échange de noms). Chronométrer, relever les écarts du rapport.
Mesurer aussi la latence de la caisse depuis la boutique (rechargement du catalogue, envoi d'un ticket).

**Contrôle** : mêmes effectifs et mêmes soldes que la répétition du 06/12 sur le MinisForum.

### Étape 7 : bascule vers le VPS

1. Annoncer la fenêtre aux bénévoles, boutique fermée, **toutes les caisses ont envoyé leurs opérations**.
2. Dernière reprise de l'ancien logiciel (boutique fermée), contrôles, échange de noms sur le VPS.
3. Passer le **nom de domaine** sur l'adresse du VPS (durée de vie courte, 300 s, abaissée la veille).
4. Sur chaque caisse : se reconnecter. Avec la version qui nomme la base (SIG-0010), la caisse recharge
   d'elle-même son catalogue. Garder l'ancien nom `epicafe.ddns.net` quelques jours, avec une redirection
   depuis le MinisForum vers le nouveau nom.
5. Garder le MinisForum **en secours, application arrêtée mais intacte**, au moins un mois.

**Retour arrière** : remettre l'ancien nom de domaine (ou le DNS) sur le MinisForum, redémarrer son
`episoft-web`. Les opérations saisies entre-temps sur le VPS sont à reporter à la main ; on le sait d'avance
et on garde la fenêtre courte.

### Étape 8 : après la bascule

- Fermer les ports 80/443 de la box vers le MinisForum quand la redirection n'est plus utile. La MariaDB
  (6382) reste fermée.
- Planifier la restauration annuelle sur un autre poste et noter la date et la durée.
- Mettre à jour `README.md`, `docs/maintenance.md` (section « Hosting »), `CLAUDE.md` (serveur de production) et
  la mémoire du déploiement.

## 6. Risques et parades

| Risque | Parade |
|---|---|
| Serveur non mis à jour, attaque sur SSH ou Caddy | `unattended-upgrades`, clé SSH seule, `fail2ban`, pare-feu à 3 ports, surveillance mensuelle. |
| Perte de la clé privée `age` | Deux exemplaires hors du VPS (gestionnaire de mots de passe, coffre de l'association). Sans elle, les copies chiffrées sont illisibles. |
| Perte de `FISCAL_SEAL_KEY` | Même chose ; la chaîne reste vérifiable mais les signatures ne le sont plus. |
| Panne ou arrêt de l'hébergeur | Instantanés + copie chiffrée hors site ; restauration annuelle essayée ; la caisse hors ligne tient quelques heures. |
| Données personnelles hors de France | Hébergeur et centre de données dans l'UE, contrat de sous-traitance (RGPD) signé, mention dans le registre des traitements de l'association. |
| Coût qui dérive | Plan fixe mensuel, pas de facturation à l'usage. Alerte facturation chez l'hébergeur. |
| Reprise de l'ancien logiciel interrompue | Elle est idempotente et refaisable (voir `docs/plan-mise-en-production.md`). |

## 7. Ce que je ne peux pas décider seul

V1 à V7, la date de la bascule, et la personne qui administre le VPS. Tant que ces points ne sont pas
tranchés, aucune commande n'est lancée.
