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

## 2026 · 共生

Open `/Summary/2026/` through the local server (ES modules require HTTP, rather than opening the HTML file directly). 阅读 (2D) and 展厅 (3D) are peer options in the header. The main interface is Chinese, with 共生 as its theme and 与 AI 同在 as its subtitle. The spatial scene contains a procedural sea and a minimal pavilion: a thin stone platform, one continuous display wall, a slender canopy with recessed side supports, and frameless floating displays. Small bevels soften architectural edges. Its photo, text, and book displays are directly interactive.

- Choose Photos, Thoughts, or Books in the gallery to frame a display comfortably.
- Swipe horizontally on a photo or book card to cycle through seventeen prepared photographs or the nine user-supplied books read in 2026. Their on-surface controls and the keyboard-accessible Previous / Next buttons also browse the collection.
- Scroll or swipe vertically over the reflection to read the text on its 3D surface. The camera stays still. Scroll up / down buttons provide keyboard access.
- Drag on the surrounding space to look around; wheel on the space or pinch to zoom. Touch gestures beginning on a display remain assigned to that display until released.
- Tap a display or choose Open detail to open the current item in a separate 2D dialog. Browsing does not open a dialog.
- Switch to Reading view for directly visible photo and book cards, a scrollable reflection, and optional detail windows. Photo and book selections are shared between the two modes.

The book collection contains the nine user-supplied 2026 reading records, in the supplied order. Dates, durations, publication years, word counts, ISBNs, types, links, status, and numeric Note values are preserved as supplied. Missing ISBNs and links stay empty. The book cards use original typography rather than reproduced jacket images. Full metadata appears in the detail window; Reading view also offers a title selector. Photography contains seventeen user-supplied images with the Chinese titles from `pictures/catalog.json`, without descriptions. Reflections remain explicitly marked as placeholders. `content.js` holds the shared collection, selection state, and canvas-surface rendering. `scene.js` defines geometry, viewpoints, and UV-based surface interactions; `scene.css` controls the interface and responsive layout. The scene pauses while hidden or in Reading view, and honours reduced-motion preferences.

The scene uses a locally vendored Three.js r170 module (MIT; license in `Summary/2026/vendor/`). It needs no site build step, CDN, external fonts, or remote artwork. Photo preparation is a separate Python script; see `Summary/2026/scripts/README.md` for resizing, sequential naming, colour conversion, and metadata removal. Immersive WebXR headset navigation is a subsequent milestone.
