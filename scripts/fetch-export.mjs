import { mkdir, writeFile, copyFile, readFile, cp, access } from "node:fs/promises";
import { dirname, join } from "node:path";

const api = process.env.EXPORT_API || "https://pridem-static-export-preview.khromnikita.workers.dev/api/static-export";
const assetOrigin = process.env.ASSET_ORIGIN || "https://pridem.cc";
const root = "site";

const get = async (url) => {
  const r = await fetch(url, { headers: { accept: "application/json" } });
  if (!r.ok) throw new Error("HTTP " + r.status + " for " + url);
  return r;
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

const index = await (await get(api)).json();
if (index.version !== 1 || !Array.isArray(index.cities) || index.cities.length < 1) {
  throw new Error("Unexpected city index");
}
await writeFile(join(root, "data/index.json"), JSON.stringify(index));

const allAssets = new Set();
for (const city of index.cities) {
  const snap = await (await get(api + "?city=" + encodeURIComponent(city.slug))).json();
  if (snap.version !== 1 || snap.city?.slug !== city.slug || !Array.isArray(snap.assets)) {
    throw new Error("Invalid snapshot: " + city.slug);
  }
  const cafeCount = snap.catalog?.shops?.length || 0;
  if (!Number.isFinite(cafeCount)) throw new Error("Invalid catalog: " + city.slug);
  await writeFile(join(root, "data", city.slug + ".json"), JSON.stringify(snap));
  for (const path of snap.assets) {
    if (typeof path !== "string" || !path.startsWith("/") || path.includes("..")) {
      throw new Error("Unsafe asset path: " + path);
    }
    allAssets.add(path);
  }
  console.log(city.slug + ": " + cafeCount + " cafes, " + snap.assets.length + " assets");
}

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
  try {
    const response = await fetch(url);
    if (!response.ok) {
      failed++;
      failures.push(path + " (" + response.status + ")");
      console.warn("Asset missing:", path, response.status);
      continue;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length) {
      failed++;
      failures.push(path + " (empty)");
      continue;
    }
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes);
    downloaded++;
    if (downloaded % 25 === 0) console.log("Downloaded", downloaded, "assets...");
  } catch (err) {
    failed++;
    failures.push(path + " (" + err.message + ")");
    console.warn("Asset error:", path, err.message);
  }
}

await cp("assets/original-icons", join(root, "assets", "original-icons"), { recursive: true });
await cp("assets/fonts", join(root, "assets", "fonts"), { recursive: true });
// Branding assets used by the static frontend
for (const name of ["pridem-logo-clean.png", "monument-hero-warm.webp", "coffee-ornament-pin.webp", "coffee-marker-neutral.svg", "favicon-32.png", "apple-touch-icon.png", "cinemacheb-logo-small.webp"]) {
  try { await copyFile(join("assets", name), join(root, "assets", name)); } catch {}
}

await copyFile("index.html", join(root, "index.html"));
await copyFile("app.js", join(root, "app.js"));
await copyFile("styles.css", join(root, "styles.css"));
await writeFile(join(root, ".nojekyll"), "");

const html = await readFile("index.html", "utf8");
const pageHtml = (depth, title) => "../".repeat(depth).length
  ? html
      .replaceAll('href="./', 'href="' + "../".repeat(depth))
      .replaceAll('src="./', 'src="' + "../".repeat(depth))
      .replace("<title>Придём — городской гид</title>", "<title>" + title + "</title>")
  : html;
for (const city of index.cities) {
  const dir = join(root, city.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), pageHtml(1, "Придём — " + (city.name || city.slug)));
  const snap = JSON.parse(await readFile(join(root, "data", city.slug + ".json"), "utf8"));
  const walks = (snap.walks || []).map(w => w.walk || w).filter(w => w && w.slug && w.status !== "draft");
  const routesDir = join(dir, "routes");
  await mkdir(routesDir, { recursive: true });
  await writeFile(join(routesDir, "index.html"), pageHtml(2, "Маршруты — " + (city.name || city.slug)));
  for (const walk of walks) {
    const walkDir = join(routesDir, walk.slug);
    await mkdir(walkDir, { recursive: true });
    await writeFile(join(walkDir, "index.html"), pageHtml(3, walk.title + " — " + (city.name || city.slug)));
  }
}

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
  "failed"
);
if (failures.length) {
  console.log("Failed assets (first 20):", failures.slice(0, 20).join("; "));
}
