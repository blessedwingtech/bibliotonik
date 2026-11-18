# BiblioTonik — Deployment Guide

This guide details the complete production setup of BiblioTonik on a bare Ubuntu 22.04 / 24.04 LTS VPS.

## 1. Prerequisites

- A VPS with at least **2 vCPU, 4 GB RAM, 50 GB SSD storage** (Ubuntu 22.04 or 24.04 LTS).
- A domain name pointing to the VPS public IP:
  - `A` record: `bibliotonik.org` -> `[VPS_IP]`
  - `CNAME` record: `www.bibliotonik.org` -> `bibliotonik.org`
- Cloudflare R2 bucket created (e.g. `bibliotonik-files`) with S3 API credentials.
- Mail server credentials (`mail.bittonik.com` with a Gmail fallback address).

## 2. Server Provisioning

```bash
# 1. Update system packages
sudo apt update && sudo apt upgrade -y

# 2. Install essential utilities and Docker
sudo apt install -y curl git ufw fail2ban
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 3. Add current user to docker group
sudo usermod -aG docker $USER
newgrp docker

# 4. Configure firewall (UFW)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP (Caddy ACME)
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

## 3. Clone and Configure

```bash
# Clone the repository
git clone https://github.com/blessed-wing/bibliotonik.git /opt/bibliotonik
cd /opt/bibliotonik

# Create production environment file from template
cp .env.example .env
nano .env
```

Ensure the following variables are filled in `.env`:
- `DATABASE_URL`: strong password for PostgreSQL.
- `AUTH_SECRET`: generate with `openssl rand -hex 32`.
- `AUTH_URL`: `https://bibliotonik.org`
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`.
- `SMTP_HOST`: `mail.bittonik.com`, port 587.
- `SMTP_FALLBACK_USER`: your Gmail account with App Password.
- `NEXT_PUBLIC_PAY_HUB_URL`: `https://pay.bittonik.com`

## 4. Launch Services

```bash
# Build and run containers in detached mode
docker compose up -d --build

# Run database migrations
docker compose exec app npx prisma migrate deploy

# Seed demonstration data if needed
docker compose exec app npx tsx prisma/seed.ts
```

## 5. Verifying Deployment

```bash
# Check running containers
docker compose ps

# Inspect logs
docker compose logs -f caddy
docker compose logs -f app
docker compose logs -f worker
```
