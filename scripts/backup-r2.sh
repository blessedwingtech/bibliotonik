#!/usr/bin/env bash
set -euo pipefail

# Off-site backup synchronization to Cloudflare R2
# Requires rclone configured with a remote named "cloudflare" (or RCLONE_REMOTE)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "${SCRIPT_DIR}")"

if [ -f "${PROJECT_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${PROJECT_DIR}/.env"
  set +a
fi

RCLONE_REMOTE="${RCLONE_REMOTE:-cloudflare}"
R2_BACKUP_BUCKET="${R2_BACKUP_BUCKET:-bibliotonik-backup}"
LOCAL_BACKUP_DIR="${BACKUP_DIR:-/var/backups/bibliotonik}"
LOG_DIR="/var/log/bibliotonik"
LOG_FILE="${LOG_DIR}/r2_sync.log"

mkdir -p "${LOG_DIR}" "${LOCAL_BACKUP_DIR}"

# Safety guard: never sync an empty directory that would wipe remote R2 backups
if ! find "${LOCAL_BACKUP_DIR}" -maxdepth 1 -type f -name "*.enc" | grep -q .; then
  echo "❌ ERREUR : Aucun fichier .enc trouvé dans ${LOCAL_BACKUP_DIR}. Synchronisation annulée pour protéger le bucket R2." | tee -a "${LOG_FILE}"
  exit 1
fi

# Sync local encrypted backups to the dedicated R2 backup bucket
rclone sync "${LOCAL_BACKUP_DIR}" "${RCLONE_REMOTE}:${R2_BACKUP_BUCKET}" \
  --log-file="${LOG_FILE}" \
  --log-level=INFO

echo "[$(date -Iseconds)] R2 sync completed -> ${RCLONE_REMOTE}:${R2_BACKUP_BUCKET}" >> "${LOG_FILE}"
