create table if not exists quality.claim (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references canonical.skill(id),
  text text not null,
  status text not null check (status in ('VERIFIED','PARAPHRASE','WEAK','NOT_FOUND','UNVERIFIED','REJECTED_SOURCE')),
  confidence numeric(5,4) not null check (confidence between 0 and 1),
  created_at timestamptz not null default now()
);

create table if not exists quality.evidence (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references quality.claim(id),
  artifact_id uuid not null references raw.artifact(id),
  source_url text not null,
  excerpt text not null,
  observed_at timestamptz not null default now()
);

create table if not exists quality.report (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references canonical.skill(id),
  authority numeric(5,4) not null check (authority between 0 and 1),
  freshness numeric(5,4) not null check (freshness between 0 and 1),
  corroboration numeric(5,4) not null check (corroboration between 0 and 1),
  claim_coverage numeric(5,4) not null check (claim_coverage between 0 and 1),
  translation_fidelity numeric(5,4) not null check (translation_fidelity between 0 and 1),
  structural_completeness numeric(5,4) not null check (structural_completeness between 0 and 1),
  score numeric(5,4) not null check (score between 0 and 1),
  blockers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists published.article (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references canonical.skill(id),
  language text not null check (language in ('ar','en')),
  slug text not null,
  title text not null,
  description text not null,
  body text not null,
  quality_report_id uuid not null references quality.report(id),
  status text not null check (status in ('draft','approved','published','blocked')),
  published_at timestamptz,
  unique (language, slug)
);

create table if not exists retrieval.chunk (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references published.article(id),
  language text not null check (language in ('ar','en')),
  chunk_order integer not null check (chunk_order >= 0),
  text text not null,
  source_url text not null,
  quality_score numeric(5,4) not null check (quality_score between 0 and 1),
  embedding vector(1536),
  unique (article_id, chunk_order)
);

create table if not exists analytics.event (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  language text check (language in ('ar','en')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists audit.job_run (
  id uuid primary key default gen_random_uuid(),
  job_name text not null,
  status text not null check (status in ('queued','running','succeeded','failed','paused')),
  checkpoint jsonb not null default '{}'::jsonb,
  error jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists audit.promotion_post (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references published.article(id),
  community text not null,
  status text not null check (status in ('draft','published','failed','cancelled')),
  url text,
  created_at timestamptz not null default now(),
  unique (article_id, community)
);

create index if not exists article_public_idx on published.article (language, status, published_at desc);
create index if not exists chunk_text_idx on retrieval.chunk using gin (to_tsvector('simple', text));
create index if not exists analytics_event_idx on analytics.event (event_name, created_at desc);
create index if not exists job_status_idx on audit.job_run (job_name, status, started_at desc);
