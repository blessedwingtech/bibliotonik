# BiblioTonik — Guide de Déploiement en Production

Ce guide détaille la procédure de déploiement en production de **BiblioTonik** sur un serveur virtuel dédié (VPS) Linux (Ubuntu 22.04 / 24.04 LTS) au sein de l'infrastructure **Blessed Wing Technology (BWT)**.

---

## 1. Prérequis & Architecture de Déploiement

- **Sous-domaine de production** : `https://biblio.bittonik.com`
- **Domaine principal** : `bittonik.com` (héberge déjà d'autres services de production de BWT).
- **Hub de contribution & Quotas** : `https://pay.bittonik.com`
- **Dépôt GitHub officiel** : `https://github.com/blessedwingtech/bibliotonik.git`
- **Ressources VPS minimales recommandées** :
  - 2 vCPU, 4 Go RAM (dont 1 Go réservé pour ClamAV et Tesseract).
  - 40 Go de stockage SSD / NVMe.
  - Système d'exploitation : Ubuntu 22.04 LTS ou 24.04 LTS.

---

## 2. Vérification Multi-Tenant des Ports Disponibles

Comme le VPS héberge déjà d'autres applications en ligne, vérifiez au préalable les ports actuellement occupés afin d'éviter tout conflit de liaison :

```bash
# Vérifier les ports réseau déjà occupés sur l'hôte :
sudo ss -tuln | grep -E ':(80|443|3000|3020|5432|3306)'
```

> **Garantie d'isolation BiblioTonik** :
> Les conteneurs internes PostgreSQL et ClamAV daemon **ne lient aucun port sur l'hôte** (pas de conflit avec MySQL ou un autre Postgres préexistant).
> L'application Next.js est exposée localement sur le port configurable `HOST_APP_PORT:-3020` (`127.0.0.1:3020`), prête à être relayée par le Nginx principal du serveur.

---

## 3. Installation et Configuration du Projet

```bash
# 1. Cloner le dépôt officiel BWT
git clone https://github.com/blessedwingtech/bibliotonik.git /opt/bibliotonik
cd /opt/bibliotonik

# 2. Configurer le fichier d'environnement de production
cp .env.example .env
nano .env
```

Renseignez les variables requises dans `.env` :

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://biblio.bittonik.com
HOST_APP_PORT=3020

# Clés de sécurité
AUTH_SECRET="[Généré avec : openssl rand -hex 32]"
AUTH_URL="https://biblio.bittonik.com"
AUTH_TRUST_HOST=true

# Stockage Dual (Cloudflare R2 + relais disque VPS)
STORAGE_MODE=dual
R2_ACCOUNT_ID="[Account ID Cloudflare]"
R2_ACCESS_KEY_ID="[Access Key ID R2]"
R2_SECRET_ACCESS_KEY="[Secret Access Key R2]"
R2_BUCKET_NAME=bibliotonik-files
R2_BACKUP_BUCKET=bibliotonik-backup
R2_PUBLIC_URL=

# Chiffrement des sauvegardes (à conserver aussi hors VPS !)
BACKUP_ENCRYPTION_KEY="[Généré avec : openssl rand -hex 32]"

# Base de données PostgreSQL interne
POSTGRES_USER=bibliotonik_user
POSTGRES_PASSWORD="[Mot de passe robuste]"
POSTGRES_DB=bibliotonik
DATABASE_URL=postgresql://bibliotonik_user:[Mot de passe robuste]@postgres:5432/bibliotonik?schema=public

# Serveur Mail BWT (Primaire avec fallback Gmail)
SMTP_HOST=mail.bittonik.com
SMTP_PORT=587
SMTP_USER=contact@bittonik.com
SMTP_PASS="[Mot de passe SMTP]"
SMTP_FROM="BiblioTonik <contact@bittonik.com>"

# Hub de contribution
NEXT_PUBLIC_PAY_HUB_URL=https://pay.bittonik.com
```

---

## 4. Démarrage des Services & Initialisation de la Base

```bash
# 1. Construire et lancer la pile applicative (App, Worker, Postgres, ClamAV)
docker compose up -d --build

# 2. Appliquer les migrations de schéma Prisma (via worker qui inclut le CLI Prisma)
docker compose exec worker npx prisma db push

# 3. Ensemencer les 15 œuvres de référence haïtiennes et caribéennes
docker compose exec worker npx tsx prisma/seed.ts

# 4. Vérifier la santé des conteneurs
docker compose ps
```

---

## 5. Configuration Nginx Hôte (Reverse Proxy & SSL Let's Encrypt)

Créez le bloc serveur virtuel Nginx sur la machine hôte :

`/etc/nginx/sites-available/biblio.bittonik.com` :

```nginx
server {
    listen 80;
    server_name biblio.bittonik.com;

    # Limite téléversement PDF jusqu'à 200 Mo (+ marge HTTP)
    client_max_body_size 210M;
    proxy_read_timeout 120s;
    proxy_send_timeout 120s;

    location / {
        proxy_pass http://127.0.0.1:3020;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Activez le site et générez le certificat SSL :

```bash
sudo ln -s /etc/nginx/sites-available/biblio.bittonik.com /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Obtention du certificat SSL/TLS gratuit Let's Encrypt
sudo certbot --nginx -d biblio.bittonik.com
```

---

## 6. Automatisation des Sauvegardes Quotidiennes Chiffrées (AES-256)

1. Rendez les scripts exécutables :
   ```bash
   chmod +x /opt/bibliotonik/scripts/backup-db.sh
   chmod +x /opt/bibliotonik/scripts/backup-r2.sh
   chmod +x /opt/bibliotonik/scripts/restore-db.sh
   ```

2. Configurez `rclone config` (remote S3 Cloudflare R2 nommé `cloudflare`), puis ajoutez la tâche planifiée dans le Crontab root (`sudo crontab -e`) pour exécuter le dump chiffré à 02:00 UTC et la réplication R2 à 02:15 UTC :
   ```cron
   0 2 * * * /opt/bibliotonik/scripts/backup-db.sh >> /var/log/bibliotonik-backup.log 2>&1
   15 2 * * * /opt/bibliotonik/scripts/backup-r2.sh >> /var/log/bibliotonik-backup.log 2>&1
   ```

3. Procédure de restauration d'urgence :
   ```bash
   ./scripts/restore-db.sh /var/backups/bibliotonik/dump_bibliotonik_YYYYMMDD_HHMMSS.sql.gz.enc
   ```
