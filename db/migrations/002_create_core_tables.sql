create table if not exists raw.source_registry (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('manus','cloud','github','gitlab','codeberg')),
  name text not null,
  homepage_url text not null,
  terms_url text,
  robots_allowed boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (kind, homepage_url)
);

create table if not exists raw.artifact (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references raw.source_registry(id),
  canonical_url text not null,
  content_hash text not null,
  content_type text not null,
  body bytea not null,
  fetched_at timestamptz not null default now(),
  unique (source_id, canonical_url, content_hash)
);

create table if not exists canonical.skill (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references raw.source_registry(id),
  source_version_artifact_id uuid not null references raw.artifact(id),
  slug text not null,
  canonical_name text not null,
  summary text not null default '',
  created_at timestamptz not null default now(),
  unique (source_id, slug)
);

create table if not exists canonical.translation (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references canonical.skill(id),
  language text not null check (language in ('ar','en')),
  title text not null,
  body text not null,
  translator_version text not null,
  completeness numeric(5,4) not null check (completeness between 0 and 1),
  created_at timestamptz not null default now(),
  unique (skill_id, language, translator_version)
);

create index if not exists artifact_source_fetched_idx on raw.artifact (source_id, fetched_at desc);
create index if not exists skill_name_idx on canonical.skill using gin (to_tsvector('simple', canonical_name));
create index if not exists translation_language_idx on canonical.translation (language, skill_id);
