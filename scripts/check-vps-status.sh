#!/usr/bin/env bash
# ==============================================================================
# BiblioTonik — VPS Diagnostic & Multi-Tenancy Pre-Flight Check
# Blessed Wing Technology (BWT)
#
# Usage on VPS:
#   chmod +x scripts/check-vps-status.sh
#   ./scripts/check-vps-status.sh
# ==============================================================================

set -u

echo "=========================================================="
echo "🖥️  [$(date -Iseconds)] DIAGNOSTIC DU SERVEUR VPS BWT"
echo "=========================================================="
echo ""

# 1. Host and Uptime
echo "--- [1] SYSTÈME & CHARGE CPU ---"
echo "Hôte     : $(hostname)"
echo "Kernel   : $(uname -r)"
echo "CPU Cores: $(nproc)"
echo "Charge   : $(uptime)"
echo ""

# 2. RAM & Swap
echo "--- [2] MÉMOIRE VIVE (RAM) & SWAP ---"
free -h
echo ""

# 3. Disk Space
echo "--- [3] ESPACE DISQUE & STOCKAGE ---"
df -h / /var /home 2>/dev/null || df -h /
echo ""

# 4. Open Network Ports
echo "--- [4] PORTS EN ÉCOUTE SUR L'HÔTE (Vérification Multi-Tenant) ---"
if command -v ss >/dev/null 2>&1; then
  sudo ss -tulnp | grep -E ':(80|443|3000|3020|3306|5432|6379|8080|9000)' || sudo ss -tulnp
elif command -v netstat >/dev/null 2>&1; then
  sudo netstat -tulnp | grep -E ':(80|443|3000|3020|3306|5432|6379|8080|9000)' || sudo netstat -tulnp
fi
echo ""

# 5. Docker Status & Existing Containers
echo "--- [5] CONTENEURS DOCKER ACTIFS & EN PAUSE ---"
if command -v docker >/dev/null 2>&1; then
  sudo docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
else
  echo "⚠️ Docker n'est pas encore installé sur cette machine."
fi
echo ""

# 6. Existing Nginx Sites
echo "--- [6] SITES WEB CONFIGURÉS SUR LE NGINX DU VPS ---"
if [ -d "/etc/nginx/sites-enabled" ]; then
  ls -la /etc/nginx/sites-enabled/
  echo ""
  echo "Domaines configurés dans Nginx :"
  grep -r "server_name" /etc/nginx/sites-enabled/ 2>/dev/null | grep -v "#" || true
else
  echo "Aucun répertoire /etc/nginx/sites-enabled trouvé."
fi
echo ""

# 7. Check if port 3020 (BiblioTonik target port) is free
echo "--- [7] CONFLIT ÉVENTUEL SUR LE PORT BIBLIOTONIK (3020) ---"
if sudo ss -tuln 2>/dev/null | grep -q ":3020 "; then
  echo "⚠️  ATTENTION : Le port 3020 est DÉJÀ OCCUPÉ sur ce VPS !"
  echo "👉 Vous devrez définir HOST_APP_PORT=3021 (ou un autre port libre) dans votre .env."
else
  echo "✅ Le port 3020 est TOTALEMENT LIBRE pour BiblioTonik."
fi
echo ""

echo "=========================================================="
echo "✅ Diagnostic terminé. Prêt pour le déploiement de biblio.bittonik.com"
echo "=========================================================="
