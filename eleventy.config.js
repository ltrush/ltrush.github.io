import crypto from "node:crypto";
import fs from "node:fs";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import deflist from "markdown-it-deflist";
import site from "./src/_data/site.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Project dates are "2026-03", "2026", or "present"
function parseMonth(value) {
  const [year, month] = String(value).split("-").map(Number);
  return { year, month };
}

function formatMonth(value) {
  const { year, month } = parseMonth(value);
  return month ? `${MONTHS[month - 1]} ${year}` : String(year);
}

function dateRange({ start, end }) {
  if (!end || end === start) return formatMonth(start);
  if (end === "present") return `${formatMonth(start)} to now`;
  const from = parseMonth(start);
  const to = parseMonth(end);
  if (from.year === to.year && from.month && to.month) {
    return `${MONTHS[from.month - 1]} to ${formatMonth(end)}`;
  }
  return `${formatMonth(start)} to ${formatMonth(end)}`;
}

// Ongoing projects first (newest start first), then the most recently finished
function projectSortKey({ start, end }) {
  const ongoing = end === "present";
  const { year, month } = parseMonth(ongoing ? start : end || start);
  return (ongoing ? 1_000_000 : 0) + year * 100 + (month || 0);
}

// Adds a content hash so browsers pick up new CSS and JS right after a deploy
function versioned(url) {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(`src${url}`)).digest("hex");
  return `${url}?v=${hash.slice(0, 8)}`;
}

export default function (eleventyConfig) {
  const isLiveBuild = process.env.ELEVENTY_RUN_MODE === "build";

  // Files in an "archive" folder are never copied to the live site
  eleventyConfig.addPassthroughCopy(
    { "src/assets": "assets", "src/images": "images", CNAME: "CNAME" },
    { filter: (file) => !(isLiveBuild && file.split(/[\\/]/).includes("archive")) },
  );

  // Drafts and archived projects show up in `npm run dev` but are never built for the live site
  eleventyConfig.addPreprocessor("drafts", "md", (data) => {
    if (isLiveBuild && (data.draft || data.archived)) return false;
  });

  const byDate = (a, b) =>
    projectSortKey(b.data) - projectSortKey(a.data) || a.data.title.localeCompare(b.data.title);
  eleventyConfig.addCollection("projects", (api) =>
    api.getFilteredByGlob("src/projects/*.md").sort(byDate),
  );
  eleventyConfig.addCollection("archivedProjects", (api) =>
    api.getFilteredByGlob("src/projects/archive/*.md").sort(byDate),
  );
  eleventyConfig.addCollection("essays", (api) =>
    api.getFilteredByGlob("src/essays/*.md").sort((a, b) => b.date - a.date),
  );

  // Every <img> becomes responsive WebP with width and height set
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp"],
    widths: [400, 800, 1600],
    svgShortCircuit: true,
    htmlOptions: {
      imgAttributes: { loading: "lazy", decoding: "async", sizes: "(max-width: 688px) 100vw, 640px" },
    },
  });

  eleventyConfig.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "essays", limit: 0 },
    metadata: {
      language: "en",
      title: `Essays by ${site.name}`,
      subtitle: site.description,
      base: `${site.url}/`,
      author: { name: site.name },
    },
  });

  eleventyConfig.amendLibrary("md", (md) => {
    md.set({ typographer: true });
    md.use(deflist);
  });

  eleventyConfig.addFilter("dateRange", dateRange);
  eleventyConfig.addFilter("fullUrl", (path) => new URL(path, site.url).href);
  eleventyConfig.addFilter("longDate", (date) =>
    date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" }),
  );
  eleventyConfig.addFilter("isoDate", (date) => date.toISOString().slice(0, 10));
  eleventyConfig.addFilter("versioned", versioned);

  const caption = (text) => (text ? `<figcaption>${escapeHtml(text)}</figcaption>` : "");

  eleventyConfig.addShortcode(
    "figure",
    (src, alt, text) =>
      `<figure><a class="zoom" href="${src}"><img src="${src}" alt="${escapeHtml(alt)}"></a>${caption(text)}</figure>`,
  );
  // Games live in src/_includes/games/<name>.html and src/assets/js/<name>.js
  eleventyConfig.addShortcode("game", (name) => {
    const html = fs.readFileSync(`src/_includes/games/${name}.html`, "utf8").trim();
    return `${html}<script type="module" src="${versioned(`/assets/js/${name}.js`)}"></script>`;
  });
  eleventyConfig.addShortcode(
    "youtube",
    (id, title, text) =>
      `<figure><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${escapeHtml(title)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>${caption(text)}</figure>`,
  );
  eleventyConfig.addShortcode(
    "video",
    (src, poster, text) =>
      `<figure><video src="${src}" poster="${poster}" controls muted loop playsinline preload="none"></video>${caption(text)}</figure>`,
  );
}

export const config = {
  dir: { input: "src", output: "_site" },
  htmlTemplateEngine: "njk",
  markdownTemplateEngine: "njk",
};
