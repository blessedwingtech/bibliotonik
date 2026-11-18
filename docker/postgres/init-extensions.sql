-- Enable required PostgreSQL extensions for French full-text search and fuzzy matching
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
