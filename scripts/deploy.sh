#!/usr/bin/env bash
# ==============================================================================
# BiblioTonik — Script de mise à jour / redéploiement rapide sur VPS
# Blessed Wing Technology (BWT)
#
# Usage sur le VPS :
#   chmod +x /opt/bibliotonik/scripts/deploy.sh
#   /opt/bibliotonik/scripts/deploy.sh
# ==============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "${SCRIPT_DIR}")"
cd "${PROJECT_DIR}"

if [ -f ".env" ]; then
  set -a
  # shellcheck disable=SC1091
  source ".env"
  set +a
fi

APP_PORT="${HOST_APP_PORT:-3020}"

echo "=========================================================="
echo "🚀 [$(date -Iseconds)] Déploiement BiblioTonik..."
echo "=========================================================="

echo "1/6 📥 Récupération des dernières modifications (main)..."
git pull --ff-only origin main

echo "2/6 🏗️  Construction et redémarrage des conteneurs..."
docker compose up -d --build

echo "3/6 🔐 Vérification des permissions du volume relais..."
docker compose exec -T -u root app chown -R nextjs:nodejs /var/bibliotonik/storage

echo "4/6 🗄️  Synchronisation du schéma Prisma..."
docker compose exec -T worker npx prisma db push

echo "5/6 🧹 Nettoyage des anciennes images Docker inutilisées..."
docker image prune -f >/dev/null 2>&1 || true

echo "6/6 🩺 Vérification de santé (/api/health)..."
sleep 3
curl -fsS "http://127.0.0.1:${APP_PORT}/api/health"
echo ""
echo "=========================================================="
echo "✅ Déploiement terminé avec succès !"
echo "=========================================================="
