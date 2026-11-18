# Software Licenses Audit & Compliance

BiblioTonik is committed to open, independent scholarship and strictly adheres to software licensing ethics.
In accordance with platform requirements:
- **No strong copyleft (AGPL or strict GPL) dependencies** are used in runtime services. Specifically, Ghostscript (AGPL) and MuPDF (AGPL) are **strictly forbidden and excluded**.
- All dependencies, libraries, and binaries utilized are **100% free of charge and open source** under permissive or non-contaminating licenses (MIT, Apache-2.0, BSD, ISC, or standalone system tools).

## Core Application & Libraries

| Component | Role | License | Link |
| :--- | :--- | :--- | :--- |
| **Next.js** | Full-stack application framework | MIT | https://github.com/vercel/next.js |
| **React & ReactDOM** | User interface rendering | MIT | https://github.com/facebook/react |
| **TypeScript** | Static typing | Apache-2.0 | https://github.com/microsoft/TypeScript |
| **Tailwind CSS** | Styling & utility classes | MIT | https://github.com/tailwindlabs/tailwindcss |
| **Prisma ORM** | Database schema & query builder | Apache-2.0 | https://github.com/prisma/prisma |
| **Auth.js / NextAuth** | Authentication engine | ISC | https://github.com/nextauthjs/next-auth |
| **pg-boss** | PostgreSQL-based background job queue | MIT | https://github.com/timgit/pg-boss |
| **pdf-lib** | Pure JS PDF manipulation & metadata | MIT | https://github.com/Hopding/pdf-lib |
| **sharp** | Fast image processing (WebP covers) | Apache-2.0 | https://github.com/lovell/sharp |
| **@aws-sdk/client-s3** | S3 API client for Cloudflare R2 | Apache-2.0 | https://github.com/aws/aws-sdk-js-v3 |
| **@node-rs/argon2** | High-performance password hashing | MIT | https://github.com/napi-rs/node-rs |
| **Nodemailer** | Email transport with fallback | MIT / EUPL-1.1 | https://github.com/nodemailer/nodemailer |
| **Zod** | Schema validation | MIT | https://github.com/colinhacks/zod |
| **Nanoid** | Secure compact ID generation | MIT | https://github.com/ai/nanoid |
| **Lucide React** | Accessible iconography | ISC | https://github.com/lucide-icons/lucide |
| **Vitest** | Unit & integration testing | MIT | https://github.com/vitest-dev/vitest |
| **Playwright** | End-to-end browser testing | Apache-2.0 | https://github.com/microsoft/playwright |

## Processing Pipeline & System Binaries (Worker)

| Tool | Purpose | License | Note |
| :--- | :--- | :--- | :--- |
| **OCRmyPDF** | PDF/A generation and OCR orchestration | MPL-2.0 (Mozilla Public License 2.0) | Permissive file-level copyleft; fully safe for SaaS services, non-contaminating. |
| **Tesseract OCR** | Optical Character Recognition engine | Apache-2.0 | Permissive open source. Models used: `fra`, `eng`, `hat`. |
| **qpdf** | PDF linearization, optimization, inspection | Apache-2.0 | Permissive open source (replaces Ghostscript). |
| **ClamAV** | Antivirus scanning daemon | GPLv2 (Used strictly as an external daemon over network socket via clamd protocol; no code linkage) | Official free open source scanner. |
| **Caddy** | Reverse proxy and automatic HTTPS | Apache-2.0 | High-performance web server. |

## Prohibited Software Audit

- ❌ **Ghostscript (AGPLv3)**: Explicitly excluded. All linearization and page optimizations are performed via `qpdf` and `pdf-lib`.
- ❌ **MuPDF (AGPLv3)**: Explicitly excluded. In-browser PDF viewing is handled via `PDF.js` (Apache-2.0).
- ❌ **Commercial/Proprietary SDKs**: None used.
