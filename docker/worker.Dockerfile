# Worker Dockerfile with OCRmyPDF, Tesseract, qpdf, and Node.js
FROM node:22-bookworm-slim

# Install system dependencies (strictly permissive open source)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    ocrmypdf \
    tesseract-ocr \
    tesseract-ocr-fra \
    tesseract-ocr-eng \
    qpdf \
    clamav-client \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Create working directories
WORKDIR /app

# Copy dependency manifests
COPY package.json package-lock.json* ./
RUN npm ci

# Copy project files
COPY . .
RUN npx prisma generate

# Create storage directory
RUN mkdir -p /var/bibliotonik/storage

CMD ["npm", "run", "worker"]
