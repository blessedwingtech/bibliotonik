# BiblioTonik — Operations, Backups, and Recovery

## 1. Backup Strategy

BiblioTonik implements an automated backup plan protecting both metadata (PostgreSQL) and file assets.

### 1.1 PostgreSQL Database Backups
A cron script runs daily at 02:00 UTC, performs a consistent `pg_dump`, encrypts it with AES-256 (GPG), and saves it to a secure storage volume.

```bash
#!/bin/bash
# /opt/bibliotonik/scripts/backup-db.sh
set -e

BACKUP_DIR="/var/backups/bibliotonik"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DUMP_FILE="$BACKUP_DIR/db_$TIMESTAMP.sql.gz"
ENC_FILE="$DUMP_FILE.gpg"

mkdir -p "$BACKUP_DIR"

# Perform dump via docker container
docker compose -f /opt/bibliotonik/docker-compose.yml exec -T postgres pg_dump -U bibliotonik_user bibliotonik | gzip > "$DUMP_FILE"

# Encrypt backup
gpg --batch --yes --passphrase-file /etc/bibliotonik/backup_passphrase.key --symmetric --cipher-algo AES256 -o "$ENC_FILE" "$DUMP_FILE"
rm -f "$DUMP_FILE"

# Keep last 30 daily backups locally
find "$BACKUP_DIR" -type f -name "db_*.sql.gz.gpg" -mtime +30 -delete
```

### 1.2 Storage Mirroring and Fallback
- Primary storage: **Cloudflare R2**.
- Fallback storage: Local VPS disk (`/var/bibliotonik/storage`).
- Every upload automatically writes to R2 and can mirror to the local disk. In case of R2 downtime or rate limits, writes seamlessly persist to the local disk and are queued for background reconciliation.

## 2. Disaster Recovery & Restoration

### 2.1 Database Restoration Procedure

```bash
# 1. Stop web and worker containers
docker compose stop app worker

# 2. Decrypt target backup archive
gpg --batch --yes --passphrase-file /etc/bibliotonik/backup_passphrase.key --decrypt -o /tmp/restore.sql.gz /var/backups/bibliotonik/db_YYYYMMDD_HHMMSS.sql.gz.gpg

# 3. Restore database into postgres container
gunzip < /tmp/restore.sql.gz | docker compose exec -T postgres psql -U bibliotonik_user -d bibliotonik

# 4. Cleanup temporary file
rm -f /tmp/restore.sql.gz

# 5. Restart application services
docker compose start app worker
```

### 2.2 File Integrity Verification Job
A scheduled maintenance worker job iterates through all `FileAsset` records, verifies that the stored files match their recorded SHA-256 checksums, and alerts administrators in the Admin Dashboard if any discrepancy is detected.

## 3. Incident Management & Monitoring

- **Service Status Endpoint**: `/api/health` reports status of PostgreSQL connection, storage accessibility, and background worker queue.
- **Worker Queue Health**: Monitored via `pg-boss` statistics visible in the `/admin/jobs` dashboard.
- **Disk Space Alerts**: Ensure VPS root disk utilization remains below 80%.
