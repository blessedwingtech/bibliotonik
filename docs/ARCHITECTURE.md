# BiblioTonik — Technical Architecture

## 1. System Overview

BiblioTonik is designed as a sovereign, resilient, and lightweight academic digital repository platform tailored for preservation, low-bandwidth access, and automated academic citation indexing.

```
                          [ Web & Mobile Visitors ]
                                     │
                                     ▼
                [ Cloudflare: DNS + Edge CDN + DDoS Protection ]
                                     │
                                     ▼
                 [ VPS: Caddy Reverse Proxy (HTTPS Auto) ]
                                     │
                ┌────────────────────┴────────────────────┐
                ▼                                         ▼
     [ Next.js Application ]                     [ Worker Process ]
     • App Router (SSR for SEO)                  • pg-boss queue runner
     • Auth.js v5 (Argon2id / Google)            • ClamAV Antivirus scan
     • Public Reader & Search                    • OCRmyPDF & Tesseract
     • Admin & Author Dashboards                 • qpdf & sharp optimization
                │                                         │
                ├────────────────────┬────────────────────┘
                ▼                    ▼
     [ PostgreSQL Database ]   [ Storage Layer: StorageProvider ]
     • Relational Metadata     • Primary: Cloudflare R2 (S3 API)
     • French Full-Text Search • Fallback: Local VPS Disk Storage
     • pg_trgm & unaccent      • Automatic sync & retry
     • pg-boss Job Queue
```

## 2. Core Architectural Pillars

### 2.1 Master File Immutability
The original deposited document (PDF or scanned bundle) is stored as `FileRole.MASTER` and **is never modified or overwritten**. All conversions, optimizations, and extracts generate derived assets (`FileRole.ARCHIVE_PDFA`, `FileRole.READING`, `FileRole.MOBILE`, `FileRole.COVER_SM`, `FileRole.COVER_LG`, `FileRole.OCR_TEXT`) with independent SHA-256 integrity hashes.

### 2.2 Storage Resilience (`StorageProvider`)
The storage abstraction defines a single clean interface:
- **`CloudflareR2StorageProvider`**: Zero egress fees, high availability.
- **`LocalStorageProvider`**: High-durability local directory on the VPS disk.
- **`MultiStorageManager`**: Automatically writes to Cloudflare R2, writes or mirrors to local disk, and seamlessly falls back if R2 is unavailable.

### 2.3 Low-Bandwidth & Mobile-First Performance
- **Dynamic Derivative Delivery**: Users on 3G/4G or low-bandwidth connections automatically receive the compressed mobile derivative (72–96 DPI) instead of full-resolution PDFs.
- **On-Demand Page Streaming**: The in-browser PDF reader (built on PDF.js) renders pages dynamically on demand, without forcing users to download the full file first.
- **Lazy-Loaded Modules**: Heavy libraries (e.g., client-side WASM for edge-detection during smartphone scanning) are loaded on-demand only when accessing that specific tool.

### 2.4 Search Engine Architecture (`SearchService`)
PostgreSQL Full-Text Search is configured with the `french` dictionary, `unaccent` extension, and `pg_trgm` (trigram) indexing. It provides typo tolerance, accent insensitivity, and ranked relevance across title, abstract, keywords, and OCR-extracted text.

### 2.5 Academic Metadata & Harvestability
Every public document page renders:
- **Highwire Press tags** (`citation_title`, `citation_author`, `citation_publication_date`, `citation_pdf_url`, `citation_dissertation_institution`).
- **Dublin Core tags** (`dc.title`, `dc.creator`, `dc.date`, `dc.rights`).
- **Schema.org** JSON-LD (`Thesis`, `Book`, `ScholarlyArticle`, `Report`).
- **OAI-PMH 2.0** endpoint (`/api/oai`) responding to standard verbs (`Identify`, `ListRecords`, `GetRecord`, `ListMetadataFormats`, `ListSets`, `ListIdentifiers`) in `oai_dc`.

### 2.6 Decoupled Background Processing (`pg-boss`)
All heavy tasks (antivirus scanning, OCR, PDF linearization, cover generation) are queued asynchronously in PostgreSQL via `pg-boss`. The worker runs in a dedicated container with capped concurrency to prevent VPS CPU starvation.
