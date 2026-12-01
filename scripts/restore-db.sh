#!/usr/bin/env bash
# ==============================================================================
# BiblioTonik — Automated Database Restoration & Disaster Recovery Script (EF-34)
# Blessed Wing Technology (BWT)
#
# Usage:
#   chmod +x scripts/restore-db.sh
#   ./scripts/restore-db.sh /var/backups/bibliotonik/dump_bibliotonik_20261119_020000.sql.gz.enc
# ==============================================================================

set -euo pipefail

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <path_to_encrypted_backup_file.enc>"
  exit 1
fi

ENCRYPTED_FILE="$1"
CHECKSUM_FILE="${ENCRYPTED_FILE}.sha256"
DB_CONTAINER="${DB_CONTAINER:-bibliotonik-postgres}"
DB_USER="${POSTGRES_USER:-bibliotonik_user}"
DB_NAME="${POSTGRES_DB:-bibliotonik}"

if [ ! -f "${ENCRYPTED_FILE}" ]; then
  echo "❌ ERREUR : Le fichier '${ENCRYPTED_FILE}' n'existe pas."
  exit 1
fi

echo "=========================================================="
echo "⚠️  ATTENTION : Procédure de restauration de base de données"
echo "Cible : Base '${DB_NAME}' sur conteneur/hôte '${DB_CONTAINER}'"
echo "=========================================================="
read -p "Êtes-vous certain de vouloir restaurer et écraser les données ? (tapez 'OUI') : " CONFIRM
if [ "${CONFIRM}" != "OUI" ]; then
  echo "Annulation de l'opération."
  exit 0
fi

# 1. Verify SHA-256 Checksum if present
if [ -f "${CHECKSUM_FILE}" ]; then
  echo "🔍 Vérification de l'intégrité SHA-256..."
  sha256sum --check "${CHECKSUM_FILE}"
  echo "✅ Intégrité de l'archive validée."
fi

# 2. Prompt for decryption key if not provided via environment
if [ -z "${BACKUP_ENCRYPTION_KEY:-}" ]; then
  read -s -p "🔑 Entrez la clé secrète de déchiffrement BACKUP_ENCRYPTION_KEY : " BACKUP_ENCRYPTION_KEY
  echo ""
fi

TEMP_DUMP="/tmp/restore_${DB_NAME}_$$.sql.gz"

# 3. Decrypt
echo "🔓 Déchiffrement AES-256 de l'archive..."
openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
  -in "${ENCRYPTED_FILE}" \
  -out "${TEMP_DUMP}" \
  -pass "pass:${BACKUP_ENCRYPTION_KEY}"

# 4. Restore Database
echo "📥 Injection du dump dans PostgreSQL..."
if docker ps --format '{{.Names}}' | grep -q "^${DB_CONTAINER}$"; then
  gunzip -c "${TEMP_DUMP}" | docker exec -i "${DB_CONTAINER}" psql -U "${DB_USER}" -d "${DB_NAME}"
else
  gunzip -c "${TEMP_DUMP}" | psql -U "${DB_USER}" -d "${DB_NAME}"
fi

# 5. Clean up temporary decrypted dump
rm -f "${TEMP_DUMP}"

echo "=========================================================="
echo "🎉 Restauration terminée avec succès !"
echo "=========================================================="
