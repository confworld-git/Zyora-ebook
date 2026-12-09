import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as slugMod from "../src/utils/slugify.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");

const SITE = "https://ebooks.zyoraecom.in";
const SITE_NAME = "ZYORA E-Books";
const DEFAULT_IMAGE = `${SITE}/ebook_logo.png`;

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
// .env.production wins over .env; real environment variables win over both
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

let API_ORIGIN;
try {
  API_ORIGIN = new URL(API_URL).origin;
} catch {
  console.error(`Invalid VITE_API_URL "${API_URL}".`);
  process.exit(1);
}

const slugify = slugMod.default || slugMod.slugify;
if (typeof slugify !== "function") {
  console.error("Could not find slugify export in src/utils/slugify.js");
  process.exit(1);
}

// ---------- Helpers ----------
const template = fs.readFileSync(path.join(dist, "index.html"), "utf-8");
const pages = []; // { path, lastmod }

const esc = (s = "") =>
  String(s)
    // remove characters that are invalid in XML/HTML
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function stripHtml(html = "") {
  return String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(text, max = 155) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return (
    cut
      .slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : max)
      .trim() + "…"
  );
}

function absoluteImage(img) {
  if (!img) return DEFAULT_IMAGE;
  const value = typeof img === "string" ? img : img.url || img.src || "";
  if (!value) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;
}

function toLastmod(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString().split("T")[0];
}

function buildPage({
  title,
  description,
  path: p,
  image,
  type = "website",
  pageType = "WebPage",
  extra = [],
}) {
  const safeTitle =
    typeof title === "string" && title.trim() ? title.trim() : "E-Book";
  const fullTitle = safeTitle.includes("ZYORA")
    ? safeTitle
    : `${safeTitle} | ${SITE_NAME}`;
  const url = `${SITE}${p}`;
  const img = image || DEFAULT_IMAGE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": pageType,
        "@id": `${url}#webpage`,
        url,
        name: fullTitle,
        description,
        isPartOf: { "@id": `${SITE}/#website` },
        inLanguage: "en",
      },
      ...extra,
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: SITE_NAME,
        publisher: { "@id": `${SITE}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: SITE_NAME,
        url: SITE,
        logo: { "@type": "ImageObject", url: DEFAULT_IMAGE },
      },
    ],
  };

  // data-rh lets react-helmet-async replace these tags instead of duplicating them
  const tags = `
    <title data-rh="true">${esc(fullTitle)}</title>
    <meta data-rh="true" name="description" content="${esc(description)}" />
    <meta data-rh="true" name="robots" content="index, follow, max-image-preview:large" />
    <link data-rh="true" rel="canonical" href="${url}" />
    <meta data-rh="true" property="og:type" content="${type}" />
    <meta data-rh="true" property="og:site_name" content="${SITE_NAME}" />
    <meta data-rh="true" property="og:title" content="${esc(fullTitle)}" />
    <meta data-rh="true" property="og:description" content="${esc(description)}" />
    <meta data-rh="true" property="og:url" content="${url}" />
    <meta data-rh="true" property="og:image" content="${esc(img)}" />
    <meta data-rh="true" name="twitter:card" content="summary_large_image" />
    <meta data-rh="true" name="twitter:title" content="${esc(fullTitle)}" />
    <meta data-rh="true" name="twitter:description" content="${esc(description)}" />
    <meta data-rh="true" name="twitter:image" content="${esc(img)}" />
    <script data-rh="true" type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`;

  return template
    .replace(/<!--seo-defaults-->[\s\S]*?<!--\/seo-defaults-->/, "")
    .replace("<!--app-head-->", tags)
    .replace("<!--app-html-->", "");
}

function write(p, html, lastmod) {
  const file =
    p === "/"
      ? path.join(dist, "index.html")
      : path.join(dist, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  pages.push({ path: p, lastmod });
  console.log("generated", p);
}

// ---------- Static pages ----------
// IMPORTANT: copy the exact title/description from the <SEO> call in each page component
const staticPages = [
  {
    path: "/",
    title: "ZYORA E-Books - Discover Your Next Great Read",
    description:
      "Explore a world of ebooks at ZYORA E-Books. Discover fiction, nonfiction, educational books and kids' books to read, learn and enjoy.",
  },
  {
    path: "/about",
    title: "About ZYORA E-Books",
    description:
      "Learn about ZYORA eLibrary and our mission to make digital reading and learning accessible through a growing collection of e-books.",
  },
  {
    path: "/contact",
    title: "Contact ZYORA E-Books",
    description:
      "Contact the ZYORA eBook support team for help with purchases, digital downloads and general enquiries.",
  },
  {
    path: "/Ebooks",
    title: "Browse E-Books",
    description:
      "Discover your next favourite read from ZYORA's collection of captivating e-books, handpicked for every curious mind.",
  },
  {
    path: "/category",
    title: "Browse E-Book Categories",
    description:
      "Explore ZYORA eBook categories to find stories, knowledge and digital books for your interests.",
  },
  {
    path: "/shipping-policy",
    title: "Shipping Policy",
    description: "Shipping and delivery policy of ZYORA E-Books.",
  },
  {
    path: "/refund-policy",
    title: "Refund Policy",
    description: "Refund and cancellation policy of ZYORA E-Books.",
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service",
    description: "Terms of service for ZYORA E-Books.",
  },
];
for (const page of staticPages) write(page.path, buildPage(page)); // no lastmod for static pages

// ---------- Dynamic pages (fail the build if the API is unavailable) ----------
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
  process.exit(1); // don't ship a sitemap with missing products
}

const categories = new Map(); // slug -> { name, lastmod }
const seenPaths = new Set();

for (const p of products) {
  if (!p?.title) continue;
  const route = `/Ebooks/${slugify(p.title)}`; // must match EbookDetail.jsx
  if (seenPaths.has(route)) {
    console.warn("duplicate product slug, skipped:", route);
    continue;
  }
  seenPaths.add(route);

  const title = p.seoTitle || p.title;
  const description = truncate(
    stripHtml(p.seoDescription || p.descriptionHtml || "") ||
      `Download ${p.title} from ${SITE_NAME}.`,
  );
  const image = absoluteImage(
    p.coverImage || (Array.isArray(p.images) ? p.images[0] : null),
  );
  const lastmod = toLastmod(p.updatedAt);
  const priceValue =
    p.price ?? (Array.isArray(p.variants) ? p.variants[0]?.price : undefined);
  const numericPrice = Number(priceValue);
  const offers = Number.isFinite(numericPrice)
    ? {
        "@type": "Offer",
        url: `${SITE}${route}`,
        priceCurrency: "USD",
        price: numericPrice,
      }
    : undefined;
  const author = p.author
    ? {
        "@type": "Person",
        name: p.author,
      }
    : undefined;

  write(
    route,
    buildPage({
      path: route,
      title,
      description,
      image,
      type: "product",
      pageType: "ItemPage",
      extra: [
        {
          "@type": "Product",
          "@id": `${SITE}${route}#product`,
          name: p.title,
          description,
          image,
          category: p.category || undefined,
          author,
          bookFormat: "https://schema.org/EBook",
          inLanguage: p.language || undefined,
          sku: p.variants?.[0]?.sku || undefined,
          offers,
        },
      ],
    }),
    lastmod,
  );

  if (p.category) {
    const slug = slugify(p.category);
    const prev = categories.get(slug);
    if (!prev || (lastmod && lastmod > (prev.lastmod || ""))) {
      categories.set(slug, {
        name: p.category,
        lastmod: lastmod || prev?.lastmod,
      });
    }
  }
}

for (const [slug, { name, lastmod }] of categories) {
  write(
    `/category/${slug}`,
    buildPage({
      path: `/category/${slug}`,
      title: `${name} E-Books`,
      description: `Browse ${name} e-books at ${SITE_NAME}.`,
      pageType: "CollectionPage",
    }),
    lastmod,
  );
}

// ---------- sitemap.xml ----------
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    ({ path: p, lastmod }) => `  <url>
    <loc>${esc(SITE + p)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
  </url>`,
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);

// ---------- robots.txt ----------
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
