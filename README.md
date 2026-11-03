# Skill Atlas

> Evidence-first, bilingual knowledge atlas for discovering, verifying, translating, publishing, and answering questions about trusted software skills.

[![CI](https://github.com/abdulmajeedaltuhami/skill-atlas/actions/workflows/ci.yml/badge.svg)](https://github.com/abdulmajeedaltuhami/skill-atlas/actions/workflows/ci.yml)

Skill Atlas is an Arabic/English editorial platform for Manus, Cloud, GitHub, GitLab, and Codeberg skills. It preserves provenance, separates raw and canonical data, applies quality gates before publication, and provides grounded answers from published evidence only.

## الميزات الرئيسية

- واجهة عربية RTL وإنجليزية LTR مع صفحات ثابتة قابلة للفهرسة.
- فهرس ثنائي اللغة وصفحات تفاصيل تتضمن المصدر والرابط وتاريخ التحقق ودرجة الثقة.
- طبقة بحث بالكلمات المفتاحية مع واجهة جاهزة للانتقال إلى hybrid/vector retrieval وRRF.
- مساعد grounded يجيب من المحتوى المنشور فقط، ويعرض الاستشهادات ويرفض التخمين عند نقص الدليل.
- طبقات بيانات معزولة: `raw` و`canonical` و`quality` و`published` و`retrieval` و`analytics` و`audit`.
- سياسة جلب محافظة: احترام `robots.txt`، منع تسجيل الدخول، حدود زمنية، إعادة المحاولة، hashing، وسجل تدقيق.
- SEO متقدم: metadata لكل صفحة، Open Graph، Twitter Cards، JSON-LD، keywords، canonical وhreflang عند ضبط النطاق العام، وnoindex لصفحات البحث والمساعد.
- مولّد `sitemap.xml` و`robots.txt` يعتمد على `PUBLIC_SITE_URL` الحقيقي، ويستبعد صفحات البحث والاستعلامات من الخريطة.

## Quick start

Requirements: Node.js 22+, npm 10+, and Git.

```bash
git clone https://github.com/abdulmajeedaltuhami/skill-atlas.git
cd skill-atlas
npm ci
npm run dev
```

Open `http://localhost:3000/ar/` or `http://localhost:3000/en/`.

## Verification commands

```bash
npm run lint        # Prettier check
npm run check       # Astro diagnostics
npm run typecheck   # TypeScript, no emit
npm test            # Vitest unit suite
npm run build       # Static production build
npm run seo:generate # Generate sitemap/robots when PUBLIC_SITE_URL is set
npm audit --audit-level=high
```

The project currently has five unit suites covering quality scoring, source policy, fetching, keyword/RRF retrieval, and grounded answers.

## SEO configuration

Absolute canonical URLs and sitemap entries must use the real public website origin. Do not use an internal preview URL as a production canonical.

```bash
cp .env.example .env
PUBLIC_SITE_URL=https://your-real-public-domain.example
PUBLIC_OG_IMAGE_URL=https://your-real-public-domain.example/social-card.png
npm run seo:generate
npm run build
```

`npm run seo:generate` reads `apps/web/public/manus-routes.json`, adds the published skill detail routes from `apps/web/src/data/skills.ts`, excludes `/search/` and `/ask/`, and writes:

- `apps/web/public/sitemap.xml`
- `apps/web/public/robots.txt`

When `PUBLIC_SITE_URL` is absent, the command exits safely with a warning and does not emit guessed absolute URLs. The managed web gateway can still provide its route-based sitemap/robots behavior.

## Architecture

```text
apps/web/                 Astro pages, layouts, styles, route manifest
packages/domain/          Shared contracts and domain types
packages/sources/         Source registry and compliance policy
packages/fetcher/         Timeout/retry/hash/audit-aware fetch engine
packages/quality/         Deterministic quality score and publication gate
packages/search/          Keyword retrieval and RRF-ready contracts
packages/rag/             Published-only grounded answer core
 db/migrations/            Isolated PostgreSQL layer migrations
 db/seed/                  Initial trusted source registry
 scripts/                  Safe ingestion, reindex, and SEO generation jobs
 tests/unit/               Automated unit coverage
```

### Data-layer boundary

The database design deliberately separates immutable source captures from editorial and retrieval state:

1. `raw` stores source captures and fetch metadata.
2. `canonical` stores normalized skill identities and versioned translations.
3. `quality` stores claim checks, comparisons, scores, and publication blockers.
4. `published` stores only approved public articles.
5. `retrieval` stores chunks and future embeddings for hybrid/RAG search.
6. `analytics` stores aggregate usage signals without mixing them into content truth.
7. `audit` stores state transitions and operator/system actions.

## Source and compliance policy

Fetched pages are untrusted data, never executable instructions. Adapters must check the source registry and robots policy before network access. Login-protected pages, credential collection, CAPTCHA bypass, and community scraping outside the approved source scope are not supported.

Reddit is a publishing and promotion channel only. It is not a discovery source. Any future Reddit publisher must use explicit account credentials, subreddit rules, rate limits, deduplication, audit logs, and human approval before public posting.

## Environment variables

See `.env.example` for the safe template. Public values may be used at build time; secrets belong in project secret storage and must never be committed.

| Variable              | Purpose                                                                                   |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`     | Real public HTTPS origin for canonical, hreflang, JSON-LD URL, and sitemap/robots output. |
| `PUBLIC_OG_IMAGE_URL` | Optional absolute social preview image URL.                                               |
| `DATABASE_URL`        | Reserved for the future server/database runtime; do not place credentials in Git.         |

## Routes

- `/ar/`, `/en/` — bilingual landing pages.
- `/ar/skills/`, `/en/skills/` — published catalogs.
- `/ar/skills/:slug/`, `/en/skills/:slug/` — evidence-backed detail pages.
- `/ar/search/`, `/en/search/` — utility search pages, intentionally `noindex,follow`.
- `/ar/ask/`, `/en/ask/` — grounded assistant utility pages, intentionally `noindex,follow`.
- `/manus-routes.json` — platform route manifest.
- `/robots.txt` and `/sitemap.xml` — generated/served SEO documents.

## Contributing

1. Create a focused branch.
2. Preserve provenance and never overwrite historical source versions.
3. Add or update tests with behavior changes.
4. Run all verification commands locally.
5. Open a pull request with the data-source, quality, SEO, and security impact explained.

## License and status

The repository is under active development. Review the repository's license and deployment policy before redistributing source captures or publishing third-party skill text. The current public slice is static and safe by default; database-backed ingestion, vector indexing, Telegram delivery, and Reddit publishing are staged behind explicit interfaces.
