# BiblioTonik

> **Open, independent, and free digital repository for the preservation, access, and enhancement of academic and historical intellectual works.**  
> Sponsored and operated by **Blessed Wing Technology (BWT)**.

---

## 1. Overview & Core Principles

- **Sovereignty & Independence**: Fully autonomous platform with its own domain, user accounts, and governance.
- **Master File Immutability**: The original deposited file is never altered or overwritten. All processing produces separate derived assets with individual SHA-256 integrity hashes.
- **Mobile-First & Low Bandwidth**: Optimized for entry-level smartphones on 3G/4G networks. On-demand page virtualization, automatic lightweight derivatives (72–96 DPI), and minimal bundle footprint (~109 kB First Load JS).
- **Zero AGPL / GPL Contamination**: Strictly uses permissive open source tools (**OCRmyPDF**, **Tesseract**, **qpdf**, **sharp**, **pdf-lib**, **ClamAV**). Neither Ghostscript nor MuPDF is included. Full license audit documented in [LICENSES.md](file:///c:/Users/bless/Downloads/ben_pro/bibliotonik/LICENSES.md).
- **Internationalization (i18n)**: French interface at launch, with full dictionary structure ready for Haitian Creole (*kreyòl*) and English without refactoring.
- **Academic Standards**: Highwire Press tags, Dublin Core (`oai_dc`), Schema.org JSON-LD, OAI-PMH 2.0 endpoint, and automated citation generator (APA, MLA, Chicago, Harvard, ISO 690, BibTeX, RIS).

---

## 2. Tech Stack

- **Language**: TypeScript (strict mode enabled across all modules).
- **Application**: Next.js 15 (App Router, Server-Side Rendering for SEO), React 19, Tailwind CSS.
- **Database & Queue**: PostgreSQL 16, Prisma ORM, `pg-boss` background job queue (no Redis dependency).
- **Full-Text Search**: PostgreSQL FTS (`french` dictionary, `unaccent`, `pg_trgm`) wrapped in an interchangeable `SearchService`.
- **Authentication**: Auth.js v5 (NextAuth), Argon2id password hashing, email verification, and Google OAuth.
- **Storage**: Clean `StorageProvider` abstraction with dual implementation: **Cloudflare R2** (primary, S3 API) and **VPS Local Disk** (fallback and local mirror).
- **Worker & Document Processing**: OCRmyPDF + Tesseract (PDF/A generation and OCR), qpdf (linearization and page optimization), sharp (WebP covers), ClamAV (antivirus daemon).
- **Infrastructure**: Docker Compose, Caddy reverse proxy (automatic TLS/HTTPS), MinIO for local S3 simulation.
- **Testing**: Vitest for unit & integration tests, Playwright for end-to-end browser workflows.

---

## 3. Project Structure

```
bibliotonik/
├── .github/workflows/ci.yml       # CI pipeline (lint, test, build)
├── docker/
│   ├── app.Dockerfile             # Next.js production runner
│   ├── worker.Dockerfile          # OCRmyPDF, Tesseract, qpdf, ClamAV worker
│   ├── caddy/Caddyfile            # Production reverse-proxy config
│   └── postgres/init-extensions.sql # unaccent & pg_trgm extensions
├── docker-compose.yml             # Full production stack
├── docker-compose.dev.yml         # Local development services (Postgres, MinIO, ClamAV)
├── docs/
│   ├── ARCHITECTURE.md            # In-depth system architecture
│   ├── DEPLOYMENT.md              # Step-by-step VPS deployment guide
│   └── OPERATIONS.md              # Backups, recovery, and integrity audit
├── messages/
│   ├── fr.json                    # French (default)
│   ├── ht.json                    # Haitian Creole (ready)
│   └── en.json                    # English (ready)
├── prisma/
│   └── schema.prisma              # Complete database schema
├── src/
│   ├── app/                       # Next.js App Router pages and layouts
│   ├── components/                # UI and layout components
│   ├── lib/                       # Core libraries (i18n, db, storage, licenses, identifiers)
│   └── worker/                    # Background job processor
├── tests/
│   └── unit/                      # Vitest unit test suite
├── LICENSES.md                    # Software license audit
└── package.json
```

---

## 4. Quick Start (Development)

### 4.1 Prerequisites
- Node.js >= 22.0.0
- Docker & Docker Compose

### 4.2 Local Environment Setup

1. **Clone the repository and install dependencies**:
   ```bash
   git clone https://github.com/blessed-wing/bibliotonik.git
   cd bibliotonik
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

3. **Start local services (PostgreSQL, MinIO, ClamAV)**:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```

4. **Initialize database schema**:
   ```bash
   npx prisma db push
   # or
   npx prisma migrate dev --name init
   ```

5. **Run test suite**:
   ```bash
   npm test
   ```

6. **Start development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 5. Support & Contributions

BiblioTonik is a non-profit initiative for open access. Contributions and storage upgrades are managed through the central hub at [https://pay.bittonik.com](https://pay.bittonik.com).
