#!/usr/bin/env bash
# ==============================================================================
# BiblioTonik — Automated Encrypted PostgreSQL Backup Script (EF-34)
# Blessed Wing Technology (BWT)
#
# Usage:
#   chmod +x scripts/backup-db.sh
#   ./scripts/backup-db.sh
#
# Recommended Crontab (Runs daily at 02:00 AM UTC):
#   0 2 * * * /opt/bibliotonik/scripts/backup-db.sh >> /var/log/bibliotonik-backup.log 2>&1
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "${SCRIPT_DIR}")"

# Load non-empty .env variables if not already exported in the environment
if [ -f "${PROJECT_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${PROJECT_DIR}/.env"
  set +a
fi

# Configuration
BACKUP_DIR="${BACKUP_DIR:-/var/backups/bibliotonik}"
DATE=$(date +"%Y%m%d_%H%M%S")
DB_CONTAINER="${DB_CONTAINER:-bibliotonik-postgres}"
DB_USER="${POSTGRES_USER:-bibliotonik_user}"
DB_NAME="${POSTGRES_DB:-bibliotonik}"
BACKUP_KEY="${BACKUP_ENCRYPTION_KEY:-}"

if [ -z "${BACKUP_KEY}" ]; then
  echo "❌ ERREUR : BACKUP_ENCRYPTION_KEY est absent ! Définissez-le dans .env (openssl rand -hex 32) pour garantir des sauvegardes déchiffrables."
  exit 1
fi

RAW_DUMP="${BACKUP_DIR}/dump_${DB_NAME}_${DATE}.sql.gz"
ENCRYPTED_DUMP="${RAW_DUMP}.enc"
CHECKSUM_FILE="${ENCRYPTED_DUMP}.sha256"

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "=========================================================="
echo "🛡️  [$(date -Iseconds)] Début de la sauvegarde BiblioTonik..."
echo "=========================================================="

# 1. PostgreSQL Database Dump via Docker exec or local pg_dump
if docker ps --format '{{.Names}}' | grep -q "^${DB_CONTAINER}$"; then
  echo "📦 Sauvegarde via le conteneur Docker '${DB_CONTAINER}'..."
  docker exec -t "${DB_CONTAINER}" pg_dump -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists | gzip -9 > "${RAW_DUMP}"
else
  echo "📦 Sauvegarde via pg_dump local de la base '${DB_NAME}'..."
  pg_dump -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists | gzip -9 > "${RAW_DUMP}"
fi

# Verify dump file size
DUMP_SIZE=$(stat -c%s "${RAW_DUMP}" 2>/dev/null || stat -f%z "${RAW_DUMP}")
if [ "${DUMP_SIZE}" -lt 1024 ]; then
  echo "❌ ERREUR : Le dump brut semble corrompu ou vide (${DUMP_SIZE} octets) !"
  rm -f "${RAW_DUMP}"
  exit 1
fi
echo "✅ Dump brut généré avec succès (${DUMP_SIZE} octets)."

# 2. AES-256 Symmetric Encryption (OpenSSL PBKDF2)
echo "🔐 Chiffrement AES-256-CBC avec dérivation PBKDF2..."
openssl enc -aes-256-cbc -salt -pbkdf2 -iter 100000 \
  -in "${RAW_DUMP}" \
  -out "${ENCRYPTED_DUMP}" \
  -pass "pass:${BACKUP_KEY}"

# Securely remove unencrypted raw dump
rm -f "${RAW_DUMP}"

# 3. Calculate SHA-256 Checksum
echo "🔍 Calcul de l'empreinte de contrôle SHA-256..."
sha256sum "${ENCRYPTED_DUMP}" > "${CHECKSUM_FILE}"
cat "${CHECKSUM_FILE}"

# 4. Local Retention Policy (Keep last 30 days)
echo "🧹 Nettoyage des anciennes sauvegardes locales (> 30 jours)..."
find "${BACKUP_DIR}" -name "dump_${DB_NAME}_*.sql.gz.enc*" -type f -mtime +30 -delete

echo "=========================================================="
echo "🎉 [$(date -Iseconds)] Sauvegarde chiffrée terminée avec succès !"
echo "📁 Archive : ${ENCRYPTED_DUMP}"
echo "=========================================================="
