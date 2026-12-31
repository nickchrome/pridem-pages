import { createHash } from "node:crypto";
import { mkdir, writeFile, copyFile, readFile, cp, access } from "node:fs/promises";
import { dirname, join } from "node:path";

const primaryApi = process.env.EXPORT_API || "https://pridem-cheboksary.khromnikita.workers.dev/api/static-export";
const fallbackApi = process.env.EXPORT_API_FALLBACK || "https://pridem-static-export-preview.khromnikita.workers.dev/api/static-export";
const assetOrigin = process.env.ASSET_ORIGIN || "https://pridem-cheboksary.khromnikita.workers.dev";
const bypassSecret = process.env.EXPORT_BYPASS_SECRET || "1";
const buildId = process.env.BUILD_ID || String(Date.now());
const root = "site";

const apiHeaders = {
  accept: "application/json",
  "cache-control": "no-cache",
  "x-export-bypass-cache": bypassSecret,
};

let activeApi = primaryApi;

const getJson = async (query = "") => {
  let r = await fetch(activeApi + query, { headers: apiHeaders });
  if (r.status === 404 && activeApi === primaryApi && fallbackApi && fallbackApi !== primaryApi) {
    console.warn("Primary EXPORT_API returned 404, falling back to", fallbackApi);
    activeApi = fallbackApi;
    r = await fetch(activeApi + query, { headers: apiHeaders });
  }
  if (!r.ok) throw new Error("HTTP " + r.status + " for " + activeApi + query);
  return r.json();
};

const exists = async (path) => {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
};

await mkdir(join(root, "data"), { recursive: true });
await mkdir(join(root, "assets"), { recursive: true });

const index = await getJson();
if (index.version !== 1 || !Array.isArray(index.cities) || index.cities.length < 1) {
  throw new Error("Unexpected city index");
}
await writeFile(join(root, "data/index.json"), JSON.stringify(index));


const extMenuCache = new Map();
const mirrorExternalMenuUrl = async (url) => {
  if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return url;
  if (extMenuCache.has(url)) return extMenuCache.get(url);
  const hash = createHash("sha1").update(url).digest("hex").slice(0, 16);
  const extMatch = url.split("?")[0].match(/\.(webp|jpe?g|png|gif|avif)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase().replace("jpeg", "jpg") : "jpg";
  const rel = "/ext-menu/" + hash + "." + ext;
  const target = join(root, "assets", rel.replace(/^\//, ""));
  if (await exists(target)) {
    extMenuCache.set(url, rel);
    return rel;
  }
  try {
    const resp = await fetch(url, { headers: { accept: "image/*,*/*;q=0.8" } });
    if (resp.ok) {
      const bytes = Buffer.from(await resp.arrayBuffer());
      if (bytes.length > 0) {
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, bytes);
        extMenuCache.set(url, rel);
        return rel;
      }
    }
  } catch {}
  extMenuCache.set(url, url);
  return url;
};

const allAssets = new Set();
for (const city of index.cities) {
  const snap = await getJson("?city=" + encodeURIComponent(city.slug));
  if (snap.version !== 1 || snap.city?.slug !== city.slug || !Array.isArray(snap.assets)) {
    throw new Error("Invalid snapshot: " + city.slug);
  }
  const cafeCount = snap.catalog?.shops?.length || 0;
  city.cafeCount = cafeCount;
  if (city.slug === "saratov" && (!city.color || city.color === "#2E6B6B")) city.color = "#A84A32";
  if (!Number.isFinite(cafeCount)) throw new Error("Invalid catalog: " + city.slug);
  for (const shop of snap.catalog?.shops || []) {
    if (Array.isArray(shop?.menu?.images)) {
      for (let i = 0; i < shop.menu.images.length; i++) {
        shop.menu.images[i] = await mirrorExternalMenuUrl(shop.menu.images[i]);
      }
    }
  }
  await writeFile(join(root, "data", city.slug + ".json"), JSON.stringify(snap));
  for (const path of snap.assets) {
    if (typeof path !== "string" || !path.startsWith("/") || path.includes("..")) {
      throw new Error("Unsafe asset path: " + path);
    }
    allAssets.add(path);
  }
  // Ensure artwork monument & marker paths are included if relative
  for (const extra of [snap.artwork?.monument, snap.artwork?.marker]) {
    if (typeof extra === "string" && extra.startsWith("/") && !extra.includes("..")) {
      allAssets.add(extra);
    }
  }
  console.log(city.slug + ": " + cafeCount + " cafes, " + snap.assets.length + " assets");
}
const defaultCityCoverFiles = {
  cheboksary: "Чебоксарский_залив_летом.jpg",
  saratov: "Вечерний_Саратов.jpg",
  novoross: "Novo-2010-08-27-040.jpg",
  voronezh: "Tsentralnyy_rayon,_Voronez,_Voronezhskaya_oblast',_Russia_-_panoramio_(15).jpg",
  "5gorsk": "Mashuk_mountain.jpg",
  krasnodar: "Парк_Краснодар_(003).jpg"
};
for (const city of index.cities) {
  const fn = defaultCityCoverFiles[city.slug];
  if (!city.image && fn) {
    try {
      const coverUrl = "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(fn) + "?width=1200";
      const res = await fetch(coverUrl, { headers: { "User-Agent": "PridemStaticBuild/1.0 (https://pridem.cc)" } });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length > 5000) {
          await writeFile(join(root, "assets", "city-" + city.slug + ".jpg"), buf);
          city.cover = "assets/city-" + city.slug + ".jpg";
        }
      }
    } catch (err) {
      console.warn("City cover skipped:", city.slug, err?.message || err);
    }
  }
}
await writeFile(join(root, "data/index.json"), JSON.stringify(index));


let downloaded = 0;
let skipped = 0;
let failed = 0;
const failures = [];

for (const path of allAssets) {
  const target = join(root, "assets", path.replace(/^\//, ""));
  if (await exists(target)) {
    skipped++;
    continue;
  }
  const url = assetOrigin.replace(/\/$/, "") + path;
  let ok = false;
  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        lastErr = String(response.status);
        if (response.status >= 400 && response.status < 500 && response.status !== 429) break;
        continue;
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (!bytes.length) {
        lastErr = "empty";
        continue;
      }
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, bytes);
      downloaded++;
      ok = true;
      if (downloaded % 25 === 0) console.log("Downloaded", downloaded, "assets...");
      break;
    } catch (err) {
      lastErr = err.message;
    }
  }
  if (!ok) {
    failed++;
    failures.push(path + " (" + lastErr + ")");
    console.error("Asset failed:", path, lastErr);
  }
}

await cp("assets/original-icons", join(root, "assets", "original-icons"), { recursive: true });
await cp("assets/fonts", join(root, "assets", "fonts"), { recursive: true });

// Branding, monuments, favicons & author signature used by the static frontend
const staticAssets = [
  "pridem-logo-clean.png",
  "dirosn-signature.png",
  "monument-hero-warm.webp",
  "5gorsk-eagle-original.webp",
  "krasnodar-catherine-ii-warm.webp",
  "coffee-ornament-pin.webp",
  "coffee-ornament.png",
  "coffee-marker-neutral.svg",
  "favicon.svg",
  "favicon-32.png",
  "favicon-16.png",
  "apple-touch-icon.png",
  "cinemacheb-logo-small.webp"
];
for (const name of staticAssets) {
  try { await copyFile(join("assets", name), join(root, "assets", name)); } catch {}
}

await copyFile("app.js", join(root, "app.js"));
await copyFile("styles.css", join(root, "styles.css"));
await writeFile(join(root, ".nojekyll"), "");

const buildScript = `<script>window.__PRIDEM_BUILD_ID__=${JSON.stringify(buildId)};</script>`;
const rawHtml =( await readFile("index.html", "utf8")).replace(/\?v=20261226123527/g, `?v=${encodeURIComponent(buildId)}`);
const html = rawHtml.includes("</head>")
  ? rawHtml.replace("</head>", buildScript + "\n</head>")
  : buildScript + rawHtml;

const SITE_ORIGIN = "https:" + "//pridem.cc";
const DEFAULT_DESC = "Придём — независимый городской гид по кофейням и интересным местам.";
const OG_IMAGE = SITE_ORIGIN + "/assets/pridem-logo-clean.png";
const CITY_GENITIVE = {
  cheboksary: "Чебоксар",
  "5gorsk": "Пятигорска",
  novoross: "Новороссийска",
  voronezh: "Воронежа",
  krasnodar: "Краснодара"
};
const escAttr = (s) => String(s || "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const pageHtml = (depth, title, opts = {}) => {
  const prefix = "../".repeat(depth);
  const desc = opts.description || DEFAULT_DESC;
  const canonical = SITE_ORIGIN + (opts.path || "/");
  const ogImg = opts.image || OG_IMAGE;
  const seoTags = [
    `<link rel="canonical" href="${escAttr(canonical)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:locale" content="ru_RU">`,
    `<meta property="og:site_name" content="Придём">`,
    `<meta property="og:title" content="${escAttr(title)}">`,
    `<meta property="og:description" content="${escAttr(desc)}">`,
    `<meta property="og:url" content="${escAttr(canonical)}">`,
    `<meta property="og:image" content="${escAttr(ogImg)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escAttr(title)}">`,
    `<meta name="twitter:description" content="${escAttr(desc)}">`,
    `<meta name="twitter:image" content="${escAttr(ogImg)}">`
  ].join("\n  ");

  let out = html
    .replace("<title>Придём — независимые городские гиды</title>", "<title>" + escAttr(title) + "</title>")
    .replace(`<meta name="description" content="${DEFAULT_DESC}">`, `<meta name="description" content="${escAttr(desc)}">`)
    .replace("</head>", "  " + seoTags + "\n</head>");
  if (prefix) {
    out = out
      .replaceAll('href="./', 'href="' + prefix)
      .replaceAll('src="./', 'src="' + prefix);
  }
  return out;
};

const sitemapUrls = ["/"];
await writeFile(join(root, "index.html"), pageHtml(0, "Придём — независимые городские гиды", { path: "/", description: DEFAULT_DESC }));

for (const city of index.cities) {
  const cityName = city.name || city.slug;
  const cityGen = CITY_GENITIVE[city.slug] || cityName;
  const dir = join(root, city.slug);
  await mkdir(dir, { recursive: true });

  const snap = JSON.parse(await readFile(join(root, "data", city.slug + ".json"), "utf8"));
  const cityDesc = "Независимый гид по кофейням " + cityGen + ": карта, проверенные адреса, фото, часы работы и особенности.";
  const cityPath = "/" + city.slug + "/";
  sitemapUrls.push(cityPath);
  await writeFile(join(dir, "index.html"), pageHtml(1, "Кофейни " + cityGen + " — Придём", { path: cityPath, description: cityDesc }));

  // Routes & individual walks
  const walks = (snap.walks || []).map(w => w.walk || w).filter(w => w && w.slug && w.status !== "draft");
  const routesDir = join(dir, "routes");
  await mkdir(routesDir, { recursive: true });
  const routesPath = "/" + city.slug + "/routes/";
  sitemapUrls.push(routesPath);
  await writeFile(join(routesDir, "index.html"), pageHtml(2, "Маршруты: " + cityName + " — Придём", { path: routesPath, description: cityDesc }));
  for (const walk of walks) {
    const walkDir = join(routesDir, walk.slug);
    await mkdir(walkDir, { recursive: true });
    const walkPath = "/" + city.slug + "/routes/" + walk.slug + "/";
    sitemapUrls.push(walkPath);
    await writeFile(join(walkDir, "index.html"), pageHtml(3, walk.title + " — " + cityName + " — Придём", { path: walkPath, description: walk.summary || cityDesc }));
  }

  // Journal / News pages when enabled
  const articles = snap.journal?.enabled ? (snap.journal.articles || []).filter(a => a && a.slug) : [];
  if (articles.length) {
    sitemapUrls.push("/" + city.slug + "/journal/");
    for (const seg of ["news", "journal"]) {
      const newsDir = join(dir, seg);
      await mkdir(newsDir, { recursive: true });
      await writeFile(join(newsDir, "index.html"), pageHtml(2, "Журнал: " + cityName + " — Придём", { path: "/" + city.slug + "/journal/", description: cityDesc }));
      for (const art of articles) {
        const artDir = join(newsDir, art.slug);
        await mkdir(artDir, { recursive: true });
        const artPath = "/" + city.slug + "/journal/" + art.slug + "/";
        if (seg === "journal") sitemapUrls.push(artPath);
        await writeFile(join(artDir, "index.html"), pageHtml(3, (art.title || "Статья") + " — Журнал — Придём", { path: artPath, description: art.excerpt || cityDesc }));
      }
    }
  }
}

await writeFile(join(root, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + SITE_ORIGIN + "/sitemap.xml\n");
const todayIso = new Date().toISOString().slice(0, 10);
const sitemapNs = "http:" + "//www.sitemaps.org/schemas/sitemap/0.9";
const sitemapXml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="' + sitemapNs + '">\n' +
  sitemapUrls.map(p => `  <url><loc>${SITE_ORIGIN}${p}</loc><lastmod>${todayIso}</lastmod></url>`).join("\n") +
  "\n</urlset>\n";
await writeFile(join(root, "sitemap.xml"), sitemapXml);

console.log(
  "Export complete:",
  index.cities.length,
  "cities,",
  allAssets.size,
  "asset paths,",
  downloaded,
  "downloaded,",
  skipped,
  "cached,",
  failed,
  "failed,",
  "buildId=" + buildId
);
if (failures.length) {
  console.error("Failed assets (first 20):", failures.slice(0, 20).join("; "));
  process.exit(1);
}
