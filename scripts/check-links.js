// Fails if any page in _site links to a local page, image, or file that doesn't exist
import fs from "node:fs";
import path from "node:path";
import site from "../src/_data/site.js";
import tools from "../src/_data/tools.js";

const OUTPUT = "_site";
const files = fs.readdirSync(OUTPUT, { recursive: true }).filter((file) => file.endsWith(".html"));
const problems = [];
// Tools are deployed from their own repos, so they are never in _site
const toolUrls = new Set(tools.map((tool) => tool.url));

function exists(pathname) {
  const target = path.join(OUTPUT, decodeURIComponent(pathname));
  return pathname.endsWith("/")
    ? fs.existsSync(path.join(target, "index.html"))
    : fs.existsSync(target) && fs.statSync(target).isFile();
}

for (const file of files) {
  const html = fs.readFileSync(path.join(OUTPUT, file), "utf8");
  const pageUrl = new URL(file, `${site.url}/`);
  const urls = [
    ...[...html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)].map((match) => match[1]),
    ...[...html.matchAll(/\scontent="(https:[^"]+)"/g)].map((match) => match[1]),
    ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap((match) =>
      match[1].split(",").map((entry) => entry.trim().split(" ")[0]),
    ),
  ];
  for (const url of new Set(urls)) {
    const { origin, pathname, hash } = new URL(url, pageUrl);
    if (origin !== site.url || toolUrls.has(pathname)) continue;
    if (url.startsWith("#")) {
      if (!html.includes(`id="${hash.slice(1)}"`)) problems.push(`${file}: ${url}`);
    } else if (!exists(pathname)) {
      problems.push(`${file}: ${url}`);
    }
  }
}

if (problems.length) {
  console.error(`Broken links:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`Checked ${files.length} pages, no broken links.`);
