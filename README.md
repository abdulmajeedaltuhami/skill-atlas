# Skill Atlas

Skill Atlas is an evidence-first, bilingual catalog for Manus, Cloud, GitHub, GitLab, and Codeberg skills. It preserves source provenance, separates raw and published data, compares evidence, translates content into Arabic and English, and serves grounded retrieval answers.

## Current slice

This first runnable slice includes the bilingual editorial landing page, synchronized route manifest, reusable domain contracts, isolated PostgreSQL migrations, source registry seed data, and quality-gated architecture artifacts. Ingestion, translation providers, retrieval, Telegram, and Reddit promotion are intentionally staged behind interfaces so untrusted source content cannot execute application instructions.

## Commands

```bash
npm install
npm run dev
npm run check
npm run typecheck
npm run test
npm run build
```

## Safety boundary

Fetched content is untrusted data. It is parsed, normalized, scored, and cited; it is never treated as an instruction. Reddit is a promotion channel only, never a discovery source. Secrets belong in platform secret storage and never in this repository.

Read `SPEC.md`, `CAPABILITY-MAP.md`, `docs/plan.md`, and `TODO.md` before extending the system.
