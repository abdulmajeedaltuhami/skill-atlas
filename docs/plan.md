# Skill Atlas Implementation Plan

> **For agentic workers:** Implement this plan task-by-task with an independent review gate after each vertical slice. Steps use checkbox syntax for tracking.

**Goal:** Build a bilingual public knowledge platform that discovers trusted skill sources, translates and validates them, publishes SEO-quality articles, and answers grounded questions through the website and Telegram while promoting selected content on Reddit.

**Architecture:** Use a static-first Astro/TypeScript web application, a PostgreSQL/Supabase data platform with explicitly isolated schemas, and resumable background jobs for discovery, extraction, translation, quality evaluation, publishing, indexing, and channel delivery. Keep domain contracts independent from hosting and AI providers so the project remains portable.

**Tech Stack:** Astro + TypeScript; PostgreSQL/Supabase; pgvector; PostgreSQL full-text search; RRF hybrid retrieval; provider interfaces for translation/LLM; Telegram adapter; Reddit publishing adapter; GitHub Actions; Cloudflare Pages/Workers candidate hosting.

**Spec:** `/home/ubuntu/skill-atlas/SPEC.md`

## Global Constraints

- Support Arabic and English for the complete interface and published content.
- Preserve every original source separately from its translation and derived article.
- Sources in the first release are Manus Skills, Cloud Skills, GitHub, GitLab, and Codeberg.
- Reddit is a publishing and promotion channel only, never a discovery or research source.
- Publish automatically only after quality, evidence, translation, and SEO gates pass.
- Keep `raw`, `canonical`, `quality`, `published`, `retrieval`, `analytics`, and `audit` data isolated.
- Never expose raw or quality-layer data directly to public visitors.
- RAG answers must cite published sources or explicitly decline due to insufficient evidence.
- Respect robots.txt, terms, API limits, rate limits, cache, backoff, and resumable jobs.
- No secrets in source control; use environment variables and platform secret stores.
- Every change must pass lint, typecheck, tests, build, and security checks before merge.

## Review Focus

- Source content containing prompt injection or malicious HTML must be treated as untrusted data and never executed.
- A source update must create a new version without deleting historical evidence or silently overwriting published content.
- Conflicting authoritative sources must be surfaced and block publication of affected claims.
- Arabic/English routes must not cross-contaminate language, canonical URL, metadata, or retrieval chunks.
- Reddit automation must be rate-limited, community-aware, auditable, and opt-in per published article.

---

### Task 1: Repository foundation and specification lock

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.env.example`
- Create: `README.md`, `README_DEV.md`, `README_ROADMAP.md`, `CHANGELOG.md`
- Create: `packages/domain/src/index.ts`, `packages/domain/src/types.ts`
- Create: `docs/architecture.md`, `docs/data-dictionary.md`
- Create: `TODO.md`

**Interfaces:**
- Produces versioned domain types for `Source`, `SourceVersion`, `Skill`, `Translation`, `Claim`, `Evidence`, `Article`, `Chunk`, `JobRun`, and `PromotionPost`.

- [ ] Define workspace commands for `dev`, `build`, `lint`, `typecheck`, `test`, `test:integration`, `test:e2e`, `ingest`, and `reindex`.
- [ ] Define strict TypeScript domain types with stable IDs, status enums, language enum (`ar`, `en`), and provenance references.
- [ ] Add `.env.example` containing names only, never real credentials.
- [ ] Document module boundaries and data-layer access rules.
- [ ] Verify the workspace installs, typechecks, and builds with an empty application shell.

### Task 2: Layered PostgreSQL schema and migration baseline

**Files:**
- Create: `db/migrations/001_create_schemas.sql`
- Create: `db/migrations/002_create_core_tables.sql`
- Create: `db/migrations/003_create_quality_tables.sql`
- Create: `db/migrations/004_create_published_retrieval_tables.sql`
- Create: `db/migrations/005_create_analytics_audit_tables.sql`
- Create: `db/seed/001_sources.sql`
- Create: `docs/database-layers.md`
- Test: `tests/integration/database-layers.test.ts`

**Interfaces:**
- Produces schemas `raw`, `canonical`, `quality`, `published`, `retrieval`, `analytics`, and `audit` with no public exposure of restricted layers.

- [ ] Create schemas and ownership/access comments.
- [ ] Create source registry and immutable source-version tables in `raw` and `canonical`.
- [ ] Create skill, skill-version, translation, and taxonomy tables with unique constraints.
- [ ] Create claims, evidence, comparisons, quality scores, and publication decisions in `quality`.
- [ ] Create article, article-version, route, chunk, and embedding tables in `published` and `retrieval`.
- [ ] Create job-run, audit-event, search-event, chat-event, and promotion-post tables.
- [ ] Add indexes based on actual access patterns: source URL/hash, status, language, slug, dates, full-text, and vector search.
- [ ] Add RLS/policies for public published reads and restricted operational writes where the chosen platform supports them.
- [ ] Verify migrations on a clean PostgreSQL instance and assert that public reads cannot access raw/quality tables.

### Task 3: Source registry and compliant fetch engine

**Files:**
- Create: `packages/sources/src/registry.ts`
- Create: `packages/sources/src/adapters/manus.ts`
- Create: `packages/sources/src/adapters/cloud.ts`
- Create: `packages/sources/src/adapters/github.ts`
- Create: `packages/sources/src/adapters/gitlab.ts`
- Create: `packages/sources/src/adapters/codeberg.ts`
- Create: `packages/fetcher/src/robots.ts`, `rate-limit.ts`, `cache.ts`, `checkpoint.ts`, `fetch.ts`
- Test: `tests/unit/fetcher/*.test.ts`, `tests/integration/source-ingestion.test.ts`

**Interfaces:**
- `SourceAdapter.discover(): Promise<DiscoveredResource[]>`
- `Fetcher.fetch(resource: DiscoveredResource): Promise<RawArtifact>`
- `CheckpointStore.resume(jobId: string): Promise<ResumeState>`

- [ ] Implement source registry lookup and adapter configuration.
- [ ] Prefer API/RSS/Sitemap where available before HTML crawling.
- [ ] Implement robots parsing, URL validation, per-domain rate limits, cache, exponential backoff, and circuit breaker.
- [ ] Ensure repeated ingestion is idempotent by source URL and content hash.
- [ ] Add fixtures for allowed, denied, timeout, 429, malformed, and changed resources.
- [ ] Verify a killed ingestion job resumes from its checkpoint without duplicate raw records.

### Task 4: Extraction, normalization, and translation pipeline

**Files:**
- Create: `packages/extraction/src/markdown.ts`, `html.ts`, `skill-normalizer.ts`
- Create: `packages/translation/src/provider.ts`, `translate.ts`, `glossary.ts`
- Create: `workers/normalize.ts`, `workers/translate.ts`
- Test: `tests/unit/extraction/*.test.ts`, `tests/unit/translation/*.test.ts`

**Interfaces:**
- `extractSkill(raw: RawArtifact): Promise<CanonicalSkillDraft>`
- `translateDocument(input: TranslationInput, target: Language): Promise<TranslationResult>`

- [ ] Extract headings, descriptions, examples, dependencies, versions, constraints, and source locations.
- [ ] Normalize code, paths, product names, and technical terms without damaging them.
- [ ] Preserve source spans for paragraph-level provenance.
- [ ] Add translation provider abstraction and a deterministic glossary for product names and code.
- [ ] Store original and translated content with translator version and completeness score.
- [ ] Verify Arabic RTL content, English LTR content, mixed code blocks, empty sections, and partial translation failures.

### Task 5: Evidence, comparison, fact-check, and quality gate

**Files:**
- Create: `packages/quality/src/claims.ts`, `evidence.ts`, `compare.ts`, `score.ts`, `publication-gate.ts`
- Create: `docs/quality-policy.md`
- Test: `tests/unit/quality/*.test.ts`, `tests/integration/quality-gate.test.ts`

**Interfaces:**
- `extractClaims(document): Claim[]`
- `compareSources(sources): ComparisonReport`
- `evaluateQuality(input): QualityReport`
- `canPublish(report): PublicationDecision`

- [ ] Implement source authority, freshness, corroboration, claim coverage, translation fidelity, and structural completeness signals.
- [ ] Implement statuses `VERIFIED`, `PARAPHRASE`, `WEAK`, `NOT_FOUND`, `UNVERIFIED`, and `REJECTED_SOURCE`.
- [ ] Detect contradictory claims and retain both evidence trails.
- [ ] Block publication when core claim coverage is below 0.80 or an unresolved authoritative contradiction exists.
- [ ] Treat fetched pages as untrusted data; do not follow instructions embedded in them.
- [ ] Verify scores with fixtures containing corroborated, stale, uncited, and conflicting claims.

### Task 6: Bilingual publishing system and SEO

**Files:**
- Create: `apps/web/src/content.config.ts`
- Create: `apps/web/src/pages/index.astro`, `ar/index.astro`, `en/index.astro`
- Create: `apps/web/src/pages/[lang]/skills/[slug].astro`
- Create: `apps/web/src/layouts/ArticleLayout.astro`
- Create: `apps/web/src/components/ProvenanceRail.astro`, `LanguageSwitcher.astro`, `QualityBadge.astro`
- Create: `apps/web/public/manus-routes.json`, `apps/web/public/robots.txt`
- Create: `apps/web/src/pages/sitemap.xml.ts`, `rss.xml.ts`
- Test: `tests/e2e/publishing-routes.test.ts`

**Interfaces:**
- `publishApprovedArticle(articleId): Promise<PublishedArticle>`
- Route contract: `/ar/skills/:slug` and `/en/skills/:slug`

- [ ] Build the technical editorial atlas design system with RTL/LTR support, accessible typography, provenance rail, confidence badges, and responsive layouts.
- [ ] Render only approved published versions.
- [ ] Add unique metadata, canonical, hreflang, Open Graph, JSON-LD, sitemap, RSS, and route manifest.
- [ ] Add internal linking between source, category, related skill, comparison, and FAQ pages.
- [ ] Avoid thin programmatic pages; publish only pages with distinct evidence and user value.
- [ ] Verify language isolation, metadata, structured data, route manifest, keyboard navigation, and empty/error states.

### Task 7: Hybrid search and retrieval index

**Files:**
- Create: `packages/search/src/keyword.ts`, `vector.ts`, `rrf.ts`, `rerank.ts`, `query.ts`
- Create: `workers/index-published.ts`
- Create: `docs/retrieval-evaluation.md`
- Test: `tests/unit/search/*.test.ts`, `tests/integration/retrieval.test.ts`

**Interfaces:**
- `search(query: SearchQuery): Promise<SearchResult[]>`
- `indexPublishedArticle(articleId): Promise<IndexReceipt>`

- [ ] Chunk published content with language, source, version, route, and quality metadata.
- [ ] Implement PostgreSQL full-text search for exact names and versions.
- [ ] Implement vector search using pgvector with an embedding provider interface.
- [ ] Fuse keyword and vector candidates with RRF and log both component scores.
- [ ] Add optional reranking only behind a measured feature flag.
- [ ] Verify exact-term queries, Arabic queries, English queries, mixed-language queries, empty results, and filters.

### Task 8: RAG assistant for web and Telegram

**Files:**
- Create: `packages/rag/src/retrieve.ts`, `answer.ts`, `citations.ts`, `guardrails.ts`
- Create: `apps/api/src/chat/route.ts`
- Create: `apps/api/src/channels/telegram.ts`
- Create: `docs/rag-prompt.md`, `tests/fixtures/golden-questions.json`
- Test: `tests/unit/rag/*.test.ts`, `tests/integration/chat.test.ts`

**Interfaces:**
- `answerQuestion(input: QuestionInput): Promise<GroundedAnswer>`
- `formatCitations(answer): Citation[]`
- `TelegramAdapter.handle(update): Promise<DeliveryResult>`

- [ ] Retrieve only approved published chunks.
- [ ] Use a versioned prompt that requires evidence, uncertainty, and citations.
- [ ] Detect insufficient context and return a safe refusal with related links.
- [ ] Keep channel adapters thin and reuse the same RAG core.
- [ ] Add Arabic/English golden questions, exact skill comparisons, adversarial prompts, and no-answer cases.
- [ ] Verify citation correctness, groundedness, relevance, refusal accuracy, and language parity.

### Task 9: Reddit promotion workflow

**Files:**
- Create: `apps/api/src/channels/reddit.ts`
- Create: `packages/promotion/src/policy.ts`, `scheduler.ts`, `formatter.ts`
- Create: `docs/reddit-promotion-policy.md`
- Test: `tests/unit/promotion/*.test.ts`, `tests/integration/reddit-adapter.test.ts`

**Interfaces:**
- `createPromotionDraft(article, community): PromotionDraft`
- `publishPromotion(draft): Promise<PromotionReceipt>`

- [ ] Require explicit community configuration, allowed content types, and cooldowns.
- [ ] Publish only links or helpful summaries derived from already published content.
- [ ] Record subreddit, post ID, URL, status, timestamps, and errors in the audit layer.
- [ ] Respect Reddit API limits and community rules; never use Reddit as an ingestion source.
- [ ] Verify duplicate suppression, cooldowns, failed-post recovery, and opt-out behavior.

### Task 10: CI/CD, observability, and deployment

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/workflows/deploy-preview.yml`, `.github/workflows/deploy-production.yml`
- Create: `packages/observability/src/logger.ts`, `health.ts`, `metrics.ts`
- Create: `docs/deployment.md`, `docs/rollback.md`, `docs/runbooks/`
- Test: `tests/integration/health.test.ts`

**Interfaces:**
- `healthCheck(): Promise<HealthReport>`
- CI gates: lint → typecheck → unit → integration → build → security audit.

- [ ] Configure parallel CI jobs with dependency caching.
- [ ] Add preview deployment and protected production deployment with rollback.
- [ ] Add structured logs, health endpoints, job metrics, and failure alerts.
- [ ] Keep credentials in GitHub/platform secrets and document `.env.example`.
- [ ] Verify CI fails on lint/type/build/test/security regressions and deployment can roll back.

### Task 11: Final review and release readiness

**Files:**
- Modify: all implementation areas as required by review findings
- Create: `docs/release-checklist.md`, `docs/known-limitations.md`

- [ ] Run full unit, integration, and end-to-end checks.
- [ ] Run code review focused on security, SQL/RLS, data isolation, N+1 queries, XSS/SSRF, and source trust.
- [ ] Run data-quality validation on sample ingestions and golden RAG questions.
- [ ] Run SEO and accessibility checks on Arabic and English routes.
- [ ] Verify all required files, migrations, route declarations, CI workflows, and documentation exist.
- [ ] Record unresolved limitations and exact next steps; do not claim release readiness without fresh evidence.

## Execution Notes

The recommended approach is **native implementation with one independent read-only review before release**, because the data model, quality gate, and retrieval contracts are tightly coupled and the project needs a single consistent owner of the interfaces. A subagent-driven implementation is also possible, but should not be used before the layered database contracts are stable.
