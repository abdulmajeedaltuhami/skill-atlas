import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const publicDir = resolve(root, "apps/web/public");
const origin = process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, "");

if (!origin) {
  console.warn(
    "SEO docs skipped: set PUBLIC_SITE_URL to the real public HTTPS origin before generating sitemap.xml.",
  );
  process.exit(0);
}

let parsedOrigin;
try {
  parsedOrigin = new URL(origin);
  if (!["http:", "https:"].includes(parsedOrigin.protocol))
    throw new Error("origin must use http or https");
} catch (error) {
  console.error(
    `Invalid PUBLIC_SITE_URL: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}

/** @type {{routes: {path: string}[]}} */
const routeManifest = JSON.parse(
  await readFile(resolve(publicDir, "manus-routes.json"), "utf8"),
);
const staticRoutes = routeManifest.routes
  .map(/** @param {{path: string}} route */ (route) => route.path)
  .filter(
    /** @param {string} path */ (path) =>
      !path.includes(":") &&
      !path.includes("?") &&
      !path.includes("/search/") &&
      !path.includes("/ask/"),
  );
const skillsSource = await readFile(
  resolve(root, "apps/web/src/data/skills.ts"),
  "utf8",
);
const slugs = [...skillsSource.matchAll(/slug:\s*["']([^"']+)["']/g)].map(
  (match) => match[1],
);
const detailRoutes = slugs.flatMap((slug) => [
  `/ar/skills/${slug}/`,
  `/en/skills/${slug}/`,
]);
const routes = [...new Set([...staticRoutes, ...detailRoutes])];
/** @param {string} value */
const escapeXml = (value) =>
  value.replace(
    /[<>&'\"]/g,
    /** @param {string} character */ (character) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      })[character] ?? character,
  );
const urls = routes
  .map(
    (path) =>
      `  <url><loc>${escapeXml(new URL(path, `${parsedOrigin.origin}/`).toString())}</loc></url>`,
  )
  .join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
await writeFile(resolve(publicDir, "sitemap.xml"), sitemap);
await writeFile(
  resolve(publicDir, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`,
);
console.log(
  `Generated sitemap.xml with ${routes.length} public URLs for ${origin}`,
);
