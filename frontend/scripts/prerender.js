import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";
import { preview } from "vite";

const dist = path.resolve("dist");
const PORT = 4173;
const origin = `http://localhost:${PORT}`;

// Pages that should NOT be prerendered
const SKIP = ["/dashboard", "/login", "/cart", "/payment_success"];

// Starting points: the crawler discovers /Ebooks/:slug and /category/:slug from links
const seeds = [
  "/", "/about", "/contact", "/Ebooks", "/category",
  "/shipping-policy", "/refund-policy", "/terms-of-service",
];

const server = await preview({ preview: { port: PORT, open: false } });
const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });

const queue = [...seeds];
const seen = new Set();
const results = new Map();

while (queue.length) {
  const url = queue.shift();
  if (seen.has(url)) continue;
  seen.add(url);

  const page = await browser.newPage();
  try {
    await page.goto(origin + url, { waitUntil: "networkidle0", timeout: 30000 });
    // Wait for react-helmet-async to inject its tags
    await page.waitForSelector("[data-rh]", { timeout: 10000 }).catch(() => {});

    const { html, links } = await page.evaluate(() => {
      // Remove static defaults from index.html when Helmet has its own version
      document.head.querySelectorAll("meta:not([data-rh])").forEach((el) => {
        const key = el.getAttribute("name") || el.getAttribute("property");
        if (!key) return;
        if (document.head.querySelector(`meta[data-rh][name="${key}"], meta[data-rh][property="${key}"]`)) {
          el.remove();
        }
      });

      const links = [...document.querySelectorAll("a[href]")].map((a) => a.href);
      return {
        html: "<!doctype html>" + document.documentElement.outerHTML,
        links,
      };
    });

    results.set(url, html);
    console.log("prerendered", url);

    for (const href of links) {
      const u = new URL(href);
      if (u.origin !== origin) continue;
      let p = u.pathname.replace(/\/+$/, "") || "/";
      if (/\.\w+$/.test(p)) continue; // skip files (.png, .pdf ...)
      if (SKIP.some((s) => p.toLowerCase().startsWith(s))) continue;
      if (!seen.has(p)) queue.push(p);
    }
  } catch (e) {
    console.warn("failed", url, e.message);
  } finally {
    await page.close();
  }
}

await browser.close();
server.httpServer.close();

// Write files only after crawling, so dist/index.html isn't overwritten mid-crawl
for (const [url, html] of results) {
  const file =
    url === "/" ? path.join(dist, "index.html") : path.join(dist, url, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

console.log(`Done: ${results.size} pages`);
process.exit(0);