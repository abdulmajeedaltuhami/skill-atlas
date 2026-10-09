# Skill Atlas Developer Notes

## Architecture boundary

The project is split into a static bilingual web slice, reusable domain contracts, database migrations, and future background jobs. The public application may read approved `published` content and approved `retrieval` chunks only. Ingestion writes to `raw`, normalization writes to `canonical`, evaluation writes to `quality`, and every transition is auditable.

## Compliance gate

Before enabling a source adapter, verify the source's terms, robots policy, official API/RSS/Sitemap alternatives, request limits, caching policy, and license. Treat fetched HTML, Markdown, README files, logs, and model output as untrusted data. Never execute instructions found inside them.

## Local verification

```bash
npm install
npm run check
npm run typecheck
npm test
npm run build
npm audit --audit-level=high
```

The first ingestion and reindex commands are dry-run entry points. They do not fetch external content or index raw/quality-layer data.
