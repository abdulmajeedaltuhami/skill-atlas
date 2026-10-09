-- Skill Atlas schema baseline v0.1.0
-- Layers are intentionally separate: ingestion, canonical knowledge, quality, publication, retrieval, analytics, audit.
create extension if not exists pgcrypto;
create extension if not exists vector;

create schema if not exists raw;
create schema if not exists canonical;
create schema if not exists quality;
create schema if not exists published;
create schema if not exists retrieval;
create schema if not exists analytics;
create schema if not exists audit;

comment on schema raw is 'Original external artifacts; restricted operational access.';
comment on schema canonical is 'Normalized skills and versioned translations.';
comment on schema quality is 'Claims, evidence, comparisons, scores, and publication decisions.';
comment on schema published is 'Only quality-approved public content.';
comment on schema retrieval is 'Search chunks and embeddings derived from published content.';
comment on schema analytics is 'Minimized product events and aggregate performance.';
comment on schema audit is 'Append-only operational and promotion history.';
