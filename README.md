# luketrusheim.com

My personal website. It's a static site built with [Eleventy](https://www.11ty.dev/) and hosted on GitHub Pages.

## Running it

You need Node.js 22 or newer.

```bash
npm install
npm run resume   # downloads the latest resume PDF
npm run dev      # http://localhost:8080
```

`npm run build` writes the site to `_site/`, and `npm test` checks that build for broken links and missing images.

## Adding an essay

Copy `src/essays/example.md` to a new file. The file name becomes the URL, so `src/essays/my-essay.md` ends up at `/essays/my-essay/`.

```yaml
---
title: My essay
description: One sentence for the essay list and link previews.
date: 2026-12-25
draft: true
---
```

Drafts only show up in `npm run dev`. Delete the `draft` line to publish. Published essays are added to the RSS feed at `/feed.xml` automatically.

## Adding a project

Add a Markdown file to `src/projects/`.

```yaml
---
title: BuddyFinder
description: One or two sentences for the project list.
image: /images/compass/compass-ui.jpg
alt: What the image shows
start: 2026-01
end: 2026-06
tech: C++, FreeRTOS, LoRa
links:
  - label: Source on GitHub
    url: https://github.com/ltrush/example
---
```

- `start` and `end` are `YYYY-MM`. Quote a year on its own, like `"2020"`. Use `end: present` for ongoing projects, and leave `end` out for single-month ones.
- `external: https://...` makes the list link straight there instead of to a page on this site.
- `hideHero: true` leaves the image off the top of the page, for pages that start with a video.
- Definition lists (`Term`, then `: definition` on the next line) work well for specs and glossaries.

## Archiving a project

Move its Markdown file to `src/projects/archive/`, and its images to `src/images/archive/` (then update the image paths in the file). Archived projects and images are left out of the live site, but you can still see them at the bottom of the Projects page in `npm run dev`. Move the files back to bring a project back.

This repo is public, so anyone can still read archived files on GitHub.

## Images and video

Put images in `src/images/` at any size. The build converts them to WebP in several sizes. These work in both essays and projects:

```
{% figure "/images/photo.jpg", "Alt text", "Optional caption" %}
{% youtube "VIDEO_ID", "Title", "Optional caption" %}
{% video "/images/demo.mp4", "/images/poster.webp", "Optional caption" %}
```

There is also a small demo of The Bull, which works anywhere with `{% game "bull" %}`. It is an HTML file in `src/_includes/games/` and a script in `src/assets/js/`.

## Adding a tool

Tools live in their own repos, not in this one. Turn on GitHub Pages for the tool's repo and it will be at `luketrusheim.com/<repo name>/`. Once it's live, add its name, URL, and a short description to `src/_data/tools.js`. `npm test` doesn't check links to tools, so open the link yourself.

## Adding a section

Sections are listed in `src/_data/sections.js`. Each one has the answer people pick on the home page and the name in the navigation. Add an entry there and a page at the same URL, like `src/about.njk`.

## Deployment

Pushing to `main` builds and deploys the site through `.github/workflows/deploy.yml`. Pull requests get built and tested but not deployed. The `ltrush/resume` repo also triggers a deploy when the resume changes, so the PDF stays current.
