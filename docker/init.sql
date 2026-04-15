-- PostgreSQL initialization script
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Full text search configuration
CREATE TEXT SEARCH CONFIGURATION minecraft_fts (COPY = english);

-- Ensure proper encoding
SET client_encoding = 'UTF8';
