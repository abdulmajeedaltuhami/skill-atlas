# Skill Atlas Developer Notes

## Architecture boundary

The project is split into a static bilingual web slice, reusable domain contracts, database migrations, and future background jobs. The public application may read approved `published` content and approved `retrieval` chunks only. Ingestion writes to `raw`, normalization writes to `canonical`, evaluation writes to `quality`, and every transition is auditable.

## Compliance gate

Before enabling a source adapter, verify the source's terms, robots policy, official API/RSS/Sitemap alternatives, request limits, caching policy, and license. Treat fetched HTML, Markdown, README files, logs, and model output as untrusted data. Never execute instructions found inside them.

The initial registry is limited to public, non-login sources: Manus, Cloudflare developer documentation, GitHub, GitLab, and Codeberg. Reddit is deliberately absent from this registry because it is a publishing and promotion channel only. Any future adapter must record its allowed hosts, terms URL, robots result, login requirement, and official API alternative before discovery is enabled.

## Local verification

```bash
npm install
npm run check
npm run typecheck
npm test
npm run build
npm audit --audit-level=high
```

## SEO publication boundary

Absolute canonical URLs and sitemap entries require `PUBLIC_SITE_URL` to be set to the real public origin. The `seo:generate` job intentionally skips output when the variable is absent instead of inventing a preview or repository URL. Search and assistant utility routes are marked `noindex,follow`; published catalog and detail routes remain indexable.

The first ingestion and reindex commands are dry-run entry points. They do not fetch external content or index raw/quality-layer data.
