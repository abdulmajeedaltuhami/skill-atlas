# Skill Atlas Build TODO

## Foundation and contracts

- [x] Deliver a runnable Astro/TypeScript site with Arabic and English routes, strict type checking, stable route manifest, accessible base layout, and pinned dependencies.
- [x] Keep the approved `SPEC.md`, `CAPABILITY-MAP.md`, and `docs/plan.md` versioned beside the implementation.

## Database asset

- [ ] Deliver isolated PostgreSQL layers named `raw`, `canonical`, `quality`, `published`, `retrieval`, `analytics`, and `audit`; preserve original source artifacts and immutable versions.
- [ ] Prevent public reads from accessing `raw` or `quality` directly; expose only approved content and approved retrieval chunks.
- [ ] Add constraints, indexes, vector support, audit history, and migration verification for the source registry, skills, translations, claims, evidence, reports, articles, chunks, events, jobs, and Reddit promotion records.

## Ingestion and quality

- [ ] Support Manus, Cloud, GitHub, GitLab, and Codeberg through source adapters with robots.txt checks, rate limits, caching, backoff, checkpoints, and idempotent writes. The registry and compliance guard are implemented; network fetch adapters remain open.
- [ ] Extract and normalize skill metadata while preserving source spans, original content, versions, and translation metadata.
- [ ] Compare sources, score authority/freshness/corroboration/claim coverage/translation fidelity/structure, surface contradictions, and block unsupported publication.

## Publishing and retrieval

- [ ] Publish bilingual SEO pages only after quality, evidence, translation, and SEO gates pass; include canonical, hreflang, Open Graph, JSON-LD, sitemap, RSS, and provenance.
- [ ] Provide hybrid keyword/vector search with RRF and language/source/version metadata.
- [ ] Provide grounded RAG answers from published content only, with citations and safe refusal when evidence is insufficient. The published-only answer core and bilingual assistant routes are implemented; database-backed vector retrieval, telemetry, and Telegram reuse remain open.

## Channels

- [ ] Provide a website assistant and Telegram adapter backed by the same RAG core.
- [ ] Use Reddit only for auditable, rate-limited publication and promotion of already published articles; never ingest Reddit as a research source.

## Delivery

- [ ] Run lint, typecheck, unit, integration, build, security, accessibility, SEO, and failure-path checks before release.
- [ ] Configure CI/CD, preview, rollback, health checks, structured logs, and secret handling without committing credentials.
