# Haokai Hong Personal Website

This repository contains the source for a static personal website and its related pages. It is built from HTML, CSS, JavaScript, and locally stored media. There is no package manifest or build pipeline; pages load their styles, scripts, fonts, and images directly from the repository.

## Preview locally

From the repository root, start a simple static server:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Serving the files over HTTP keeps relative links and browser features working as they do when hosted. You can also open individual HTML files directly, though some browser features may behave differently.

## Site map

| Path | Contents |
| --- | --- |
| [`index.html`](index.html) | Main landing page, introduction, annual-summary links, and navigation to the other sections. |
| [`CV/`](CV/) | CV/profile page (`index.html`), its template assets, and the LaTeX source `resume.tex`. The downloadable root résumé is [`resume.pdf`](resume.pdf). |
| [`Summary/`](Summary/) | Year-by-year personal summaries for 2017–2026. 2017 and 2018 are PDFs; later years have standalone HTML pages and supporting assets. 2021 also has `notes.html`; 2023 includes an audio file; 2025 has `content.html`. |
| [`Blogs/`](Blogs/) | Blog landing page and dated/yearly entries, with images and page-specific static resources. |
| [`Diary/`](Diary/) | Diary pages for 2022 and 2024, with their own styles, scripts, fonts, and pictures. |
| [`Artistry/`](Artistry/) | Photography portfolio, galleries, and individual collection pages, backed by `Works/` image collections and shared page assets. `output.py` is a small Python snippet that prints gallery slide markup. |
| [`Research/`](Research/) | Standalone project pages for research work, plus shared assets and paper PDFs. Page names include GOAT, GGND, GADM, and GODD. |
| [`Utilis/`](Utilis/) | A files/download page and downloadable course tutorial slide decks under `assets/`. |
| [`images/`](images/) | Images used by the root landing page, including portraits, logos, and its background. |
| [`static/`](static/) | Shared root-site assets: CSS, JavaScript, fonts, images/pictures, and `all_notes.csv` data used by the homepage. |
| [`CNAME`](CNAME) | Custom-domain hostname used by static hosting configuration (`haokaihong.com`). |

### Directory conventions

Most sections are self-contained static sub-sites. Their HTML files reference assets relative to their own directory. For example, the root page uses `static/css/...`, while a page in `Blogs/` uses `Blogs/static/...`. Summary pages also retain different asset layouts by year, reflecting the distinct page designs used over time. Keep those relative paths intact when moving or renaming files.

The top-level `static/` directory serves the homepage and related root-level content. It is separate from directories such as `Blogs/static/`, `Diary/static/`, and `Artistry/static/`; similarly named files in those folders belong to their respective pages and may be different versions.

## Editing and publishing

- Edit a page's HTML directly and keep its local asset paths in sync.
- Add images, fonts, or scripts alongside the section that uses them unless they are intentionally shared by the homepage.
- The site has no build step or dependency installation. A static file host can serve the repository contents as-is; `CNAME` indicates the configured custom domain.
- There is no automated test suite in this repository. Review changed pages in a browser, especially links and image paths.

## 2026 spatial summary

Open `/Summary/2026/` through the local server. This first scene contains a procedural sea, stone terrace, open gallery, and three selectable abstract placeholder works. Drag to look around, scroll or pinch to zoom, and use the Terrace / Gallery / Horizon buttons to navigate. Daylight and dusk are available. Reading view exposes all three placeholders as keyboard-accessible buttons and remains available if WebGL cannot initialise. With JavaScript disabled, the placeholder descriptions remain visible.

The scene uses a locally vendored Three.js r170 module (MIT; license in `Summary/2026/vendor/`). It needs no build step, CDN, external fonts, or remote artwork. `scene.js` defines geometry, viewpoints, and placeholder entries; `scene.css` controls the interface and responsive layout. The scene pauses while hidden or in Reading view, and honours reduced-motion preferences. Immersive WebXR headset navigation is a subsequent milestone, not part of this initial scene.
