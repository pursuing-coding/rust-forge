import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = ["favicon.svg", "styles.css", "course-data.js", "visualizer.js", "drafts.js", "editor-caret.js", "app.js"];

const hash = crypto.createHash("sha256");
for (const file of assets) {
  hash.update(file);
  hash.update(fs.readFileSync(path.join(root, file)));
}
const version = hash.digest("hex").slice(0, 12);

const indexPath = path.join(root, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
for (const file of assets) {
  const re = new RegExp(`(\\./${file.replace(".", "\\.")})\\?v=[a-zA-Z0-9._-]+`, "g");
  html = html.replace(re, `$1?v=${version}`);
}
fs.writeFileSync(indexPath, html, "utf8");
console.log(`Synced asset version ?v=${version} in index.html`);
