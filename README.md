# Mansoor Portfolio (`mansoor-portfolio`)

Interactive 3D developer & design portfolio for **Syed Mansoor Akhter** (`@Mansoor9635`) — 4th-year B.Tech CSE student at Academy of Technology, Kolkata, **Prompt Engineer**, and UI/UX Designer & Cross-Platform Engineer.

- **Live Domain:** [https://mansoor.ifree.page/](https://mansoor.ifree.page/)
- **GitHub:** [https://github.com/Mansoor9635](https://github.com/Mansoor9635)
- **Email:** [syedmansoorakhter15@gmail.com](mailto:syedmansoorakhter15@gmail.com)

---

## Highlights

- **Botanical Sage & Obsidian Emerald Design System** (`styles/tokens.css`): Alternating `#F3F7F2` / `#040A06` polarity with Signal Emerald (`#00E87B`) accents and a live **SAGE / OBSIDIAN** toggle synced with the hero shader.
- **Typography:** `Syne` (display wordmarks), `Bricolage Grotesque` (editorial headings & body), and `JetBrains Mono` (metadata, pills, telemetry).
- **Real-Time WebGL & 3D (Zero Build Step):**
  - **Hero Fluid-Reveal Shader** (`js/shaders.js`): Domain-warped emerald plasma revealed through the `MANSOOR.` wordmark under pointer/touch.
  - **Interactive 3D Lab** (`js/scene-lab.js`): Three.js `0.170.0` sculpture with drag inertia and **Morph / Crystal / Wire** shader modes (with 2D canvas fallback).
  - **3D Sculptural Collage** (`js/scene-collage.js`): Five floating emerald glass, obsidian chrome, and wireframe polyhedra responding to pointer tilt.
- **Live GitHub Integration** (`js/github.js`, `js/data.js`): Instant 0ms boot from a verified snapshot (including **ShotSense**, **TubeForge Studio**, **PrismPDF Studio**, **Mansoor Portfolio**, and **Mansoor9635**), followed by silent 30-minute cached sync of repos, stars, language bytes, releases, and recent commit logs from `@Mansoor9635`.
- **Minimal Projects Grid & Update Logs** (`styles/sections.css`, `js/app.js`): Clean 2-column balanced cards (1 featured wide lead card + uniform aligned rows, `1fr` on mobile) with platform filters (`All`, `Desktop`, `Android`, `Web`), a filterable cross-project **Update Logs** section, and per-project changelog timelines inside every Case Study Drawer.
- **SPA History Routing & Interactive UX** (`js/app.js`):
  - Full `popstate` / `hashchange` routing (`#case/<id>`, `#contact`, `#menu`, `#ask`, and section anchors) so browser **Back / Forward** buttons work seamlessly.
  - Case study curtain-wipe drawer, emerald-matched real project SVG logos, direct email modal with one-click Copy & draft composer, local **Ask Mansoor** guide, and optional Web Audio ambient drone.
- **Performance & Accessibility:** Zero-bundler ES Modules, capped DPR (`1.2–1.75`), `IntersectionObserver` pausing offscreen WebGL loops, lazy-decoded imagery, `prefers-reduced-motion` compliance, and responsive breakpoints from mobile to ultrawide.

## Project Structure

```text
.
├── index.html                  # Semantic markup, meta/OG tags, preloader, drawers
├── .htaccess                   # Apache/InfinityFree MIME types, gzip & caching
├── styles/
│   ├── tokens.css              # Color polarity, typography, fluid spacing tokens
│   ├── base.css                # Reset, nav, menu overlay, preloader, custom cursor
│   └── sections.css            # Hero, 3D Lab, Works grid, Stage, About, Contact modal
├── js/
│   ├── data.js                 # Verified @Mansoor9635 snapshot & project definitions
│   ├── github.js               # Cached live GitHub REST API sync
│   ├── shaders.js              # Lightweight WebGL GLSL hero fluid-reveal canvas
│   ├── scene-lab.js            # Lazy Three.js interactive sculpture (Morph/Crystal/Wire)
│   ├── scene-collage.js        # Lazy Three.js floating sculptural collage
│   └── app.js                  # SPA history router, motion, UI, audio & local assistant
├── assets/                     # Bespoke obsidian-emerald editorial artwork (.jpg)
│   └── logos/                  # Real PrismPDF & TubeForge icons re-toned as emerald SVGs
├── upload_infinityfree.py      # Optional local FTP uploader (prompts creds securely)
└── UPLOAD_TO_INFINITYFREE.bat  # Windows launcher for the FTP uploader
```

## Run Locally

No Node.js or build step required—just serve the folder over HTTP:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173/`.

## Deployment

- **InfinityFree:** Upload the contents of `index.html`, `.htaccess`, `styles/`, `js/`, and `assets/` directly into `htdocs/` (or run `UPLOAD_TO_INFINITYFREE.bat`).
- **GitHub Pages:** Works out of the box from the repository root (`./` relative paths).

---

Built by **Syed Mansoor Akhter** · ©2026
