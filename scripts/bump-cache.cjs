const fs = require("fs");
const path = require("path");

const version = (process.argv[2] || new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14)).trim();
const root = process.cwd();
const skipDirs = new Set([".git", "node_modules", ".github"]);
const assetRe = /((?:href|src)=["'][^"'?]*?(?:styles\.css|app\.js))(?:\?v=[^"']*)?(["'])/g;

let updatedCount = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(path.join(dir, entry.name));
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;
    const full = path.join(dir, entry.name);
    const prev = fs.readFileSync(full, "utf8");
    const next = prev.replace(assetRe, "$1?v=" + version + "$2");
    if (next !== prev) {
      fs.writeFileSync(full, next, "utf8");
      updatedCount++;
      console.log("Updated " + path.relative(root, full) + " -> ?v=" + version);
    }
  }
}

walk(root);

if (updatedCount === 0) {
  throw new Error("No HTML files with styles.css or app.js were found to update.");
}
console.log("Total HTML files updated: " + updatedCount);
