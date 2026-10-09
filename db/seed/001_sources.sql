insert into raw.source_registry (kind, name, homepage_url, terms_url, robots_allowed)
values
  ('manus', 'Manus Skills', 'https://manus.im', 'https://manus.im/terms', true),
  ('cloud', 'Cloud Skills', 'https://developers.cloudflare.com', 'https://www.cloudflare.com/website-terms/', true),
  ('github', 'GitHub Skills', 'https://github.com', 'https://docs.github.com/en/site-policy/github-terms/github-terms-of-service', true),
  ('gitlab', 'GitLab Skills', 'https://gitlab.com', 'https://about.gitlab.com/terms/', true),
  ('codeberg', 'Codeberg Skills', 'https://codeberg.org', 'https://codeberg.org/Codeberg/org/src/branch/main/TermsOfUse.md', true)
on conflict (kind, homepage_url) do nothing;
