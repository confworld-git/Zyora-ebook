import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import * as slugMod from "../src/utils/slugify.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const SITE = "https://ebooks.zyoraecom.in";

// ---------- Env loading (Node has no import.meta.env) ----------
function loadEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    out[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
  return out;
}

const env = {
  ...loadEnvFile(path.join(root, ".env")),
  ...loadEnvFile(path.join(root, ".env.production")),
  ...process.env,
};
const API_URL = (env.VITE_API_URL || "").replace(/\/+$/, "");
if (!API_URL) {
  console.error(
    "Missing VITE_API_URL. Set it in frontend/.env.production or in the build environment.",
  );
  process.exit(1);
}

if (/localhost|127\.0\.0\.1|\[::1\]/.test(API_URL)) {
  console.warn(
    `Warning: VITE_API_URL is local (${API_URL}). A production build must use a publicly reachable API URL.`,
  );
}

try {
  new URL(API_URL);
} catch {
  console.error(`Invalid VITE_API_URL "${API_URL}".`);
  process.exit(1);
}

const slugify = slugMod.default || slugMod.slugify;
if (typeof slugify !== "function") {
  console.error("Could not find slugify export in src/utils/slugify.js");
  process.exit(1);
}

const template = fs.readFileSync(path.join(dist, "index.html"), "utf-8");
const pages = [];
const manifestPath = path.join(dist, "asset-manifest.json");
const assetManifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
fs.unlinkSync(manifestPath);
const assetPaths = new Map(
  Object.entries(assetManifest)
    .filter(([, asset]) => asset.file)
    .map(([source, asset]) => [
      `/${source.replace(/^\/+/, "")}`,
      `/${asset.file}`,
    ]),
);

const esc = (s = "") =>
  Array.from(String(s))
    .filter((character) => {
      const code = character.charCodeAt(0);
      return !(code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31));
    })
    .join("")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function replaceAssetPaths(html) {
  return html.replace(
    /\/src\/assets\/[^"'?#\s)]+/g,
    (source) => {
      const output = assetPaths.get(source);
      if (!output) throw new Error(`Could not map generated asset "${source}".`);
      return output;
    },
  );
}

function toLastmod(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().split("T")[0];
}

const staticPaths = [
  "/",
  "/about",
  "/contact",
  "/Ebooks",
  "/category",
  "/shipping-policy",
  "/refund-policy",
  "/terms-of-service",
];

let products;
try {
  const res = await fetch(`${API_URL}/api/products`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.success || !Array.isArray(json.data))
    throw new Error("Unexpected response shape");
  products = json.data;
} catch (e) {
  console.error("Could not fetch products from API:", e.message);
  process.exit(1);
}

const categories = new Map();
const productRoutes = [];
const seenPaths = new Set();
for (const product of products) {
  if (!product?.title) continue;
  const route = `/Ebooks/${slugify(product.title)}`;
  if (seenPaths.has(route)) {
    console.warn("duplicate product slug, skipped:", route);
    continue;
  }
  seenPaths.add(route);
  productRoutes.push({ route, lastmod: toLastmod(product.updatedAt) });

  if (product.category) {
    const slug = slugify(product.category);
    const lastmod = toLastmod(product.updatedAt);
    const previous = categories.get(slug);
    if (!previous || (lastmod && lastmod > (previous.lastmod || ""))) {
      categories.set(slug, {
        lastmod: lastmod || previous?.lastmod,
        route: `/category/${slug}`,
      });
    }
  }
}

const vite = await createServer({
  root,
  mode: "production",
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const { renderPage } = await vite.ssrLoadModule("/src/entry-server.jsx");
  const write = (route, lastmod) => {
    const rendered = renderPage(route, products);
    const jsonLdBlocks = [
      ...rendered.head.matchAll(
        /<script\b(?=[^>]*\btype="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ];
    if (
      !/<title\b[^>]*>[\s\S]*?<\/title>/i.test(rendered.head) ||
      !/<meta\b(?=[^>]*\bname="description")[^>]*>/i.test(rendered.head) ||
      !rendered.head.includes(`href="${SITE}${route}"`) ||
      jsonLdBlocks.length !== 1
    ) {
      throw new Error(`Incomplete SEO metadata for ${route}`);
    }

    const { "@graph": graph } = JSON.parse(jsonLdBlocks[0][1]);
    if (!Array.isArray(graph)) {
      throw new Error(`Invalid JSON-LD graph for ${route}`);
    }
    const itemLists = graph.filter((item) => item["@type"] === "ItemList");
    const hasProduct = graph.some((item) =>
      Array.isArray(item["@type"])
        ? item["@type"].includes("Product")
        : item["@type"] === "Product",
    );
    if (
      (route.startsWith("/Ebooks/") && !hasProduct) ||
      ((route === "/Ebooks" || route.startsWith("/category")) &&
        !itemLists.length)
    ) {
      throw new Error(`Missing product/list structured data for ${route}`);
    }

    const html = replaceAssetPaths(
      template
        .replace(/<!--seo-defaults-->[\s\S]*?<!--\/seo-defaults-->/, "")
        .replace("<!--app-head-->", rendered.head)
        .replace("<!--app-html-->", rendered.html),
    );

    if (
      !rendered.head.trim() ||
      !rendered.html.trim() ||
      /<!--(?:app-head|app-html|seo-defaults)/.test(html)
    ) {
      throw new Error(`Page rendering failed for ${route}`);
    }

    const file =
      route === "/"
        ? path.join(dist, "index.html")
        : path.join(dist, route, "index.html");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    pages.push({ path: route, lastmod });
    console.log("generated", route);
  };

  for (const route of staticPaths) write(route);
  for (const { route, lastmod } of productRoutes) write(route, lastmod);
  for (const { route, lastmod } of categories.values()) write(route, lastmod);
} finally {
  await vite.close();
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ({ path: route, lastmod }) => `  <url>
    <loc>${esc(SITE + route)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
  </url>`,
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);

fs.writeFileSync(
  path.join(dist, "robots.txt"),
  `User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /Login
Disallow: /cart
Disallow: /payment_success

Sitemap: ${SITE}/sitemap.xml
`,
);

console.log(`Done. ${pages.length} pages, sitemap.xml written.`);
