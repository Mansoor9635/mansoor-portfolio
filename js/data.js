/* ==========================================================================
   VERIFIED GITHUB SNAPSHOT — Mansoor9635 (Syed Mansoor Akhter)
   Used for 0ms instant initial render; enriched silently by live GitHub API.
   ========================================================================== */

export const PROFILE = {
  username: "Mansoor9635",
  name: "Syed Mansoor Akhter",
  shortBrand: "MANSOOR.",
  monogram: "M'",
  role: "Prompt Engineer · UI/UX Designer & Engineer",
  location: "Burdwan / Kolkata, India",
  school: "Academy of Technology, Adisaptagram, Kolkata",
  year: "4th-Year B.Tech CSE Student",
  company: "Tamizhan Skills",
  email: "syedmansoorakhter15@gmail.com",
  github: "https://github.com/Mansoor9635",
  linkedin: "https://linkedin.com/in/syedmansoorakhter",
  twitter: "https://x.com/syedmansoorakh4",
  instagram: "https://www.instagram.com/mansoor_9637/",
  discord: "https://discord.gg/aKPNThb8Ts",
  avatar: "https://avatars.githubusercontent.com/u/206414921?v=4",
  bio: "Fourth-year Computer Science & Engineering student at Academy of Technology, Kolkata. Prompt Engineer and UI/UX Designer & Developer—shipping native Windows and Android tools while expanding into DevOps.",
  publicRepos: 4,
  followers: 2,
  following: 1,
  joinedYear: 2025,
};

export const LANGUAGE_COLORS = {
  Kotlin: "#00e87b",
  Python: "#16a866",
  JavaScript: "#6dffc0",
  CSS: "#0d7548",
  HTML: "#a9ffda",
  "Inno Setup": "#3e6e58",
  PowerShell: "#235c42",
  Dockerfile: "#0b462b",
  TypeScript: "#34d399",
  Other: "#587366",
};

export const FEATURED_PROJECTS = [
  {
    id: "prism-pdf-studio",
    repoName: "prism-pdf-studio",
    index: "W'01",
    slot: "0",
    title: "PrismPDF Studio",
    tagline: "43 offline PDF tools, zero compromises.",
    category: "Windows 11 · Android · OCR",
    filterTags: ["all", "kotlin", "python", "releases"],
    year: "©2026",
    stars: 2,
    forks: 0,
    version: "v1.2.1",
    logo: "./assets/logos/prism-pdf-logo.svg",
    image: "./assets/prism-pdf.jpg",
    imageAlt: "Layered translucent emerald crystal glass sheets suspended over obsidian stone",
    url: "https://github.com/Mansoor9635/prism-pdf-studio",
    releaseUrl: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.1",
    summary:
      "A native, 100% offline PDF viewer, editor, and converter shipping simultaneously on Windows 11 desktop and Android (API 24–37) with inline Sejda-style text editing and RapidOCR / ML Kit OCR.",
    concept:
      "Cloud PDF tools trade privacy for convenience and break on large documents. PrismPDF puts the entire 43-tool workflow directly on-device—pairing PySide6 + PyMuPDF on Windows with a native Kotlin + Jetpack Compose port on Android that adapts its frosted glass rendering strictly to device capability.",
    highlights: [
      {
        label: "Desktop Engine",
        text: "PySide6 (Qt WebEngine), PyMuPDF, fontTools, RapidOCR (ONNX), per-user Inno Setup installer with in-place upgrades.",
      },
      {
        label: "Android Native",
        text: "Kotlin + Jetpack Compose supporting API 24–37, PdfRenderer, PdfBox-Android, bundled offline ML Kit OCR, pure-Kotlin OOXML/CSV writers.",
      },
      {
        label: "Crash & RAM Safety",
        text: "Heap-bounded LruCache (RGB_565 thumbnails), off-thread cancellable search, and atomic JSON EditJournal preserving unsaved edits.",
      },
      {
        label: "Verified Releases",
        text: "Windows Setup v1.2.0 (366 MB) & Android R8-shrunk APKs v1.2.1 (arm64-v8a 22.23 MB, armeabi-v7a 18.15 MB, universal 50.88 MB) with SHA-256.",
      },
    ],
    languages: {
      Kotlin: 428244,
      Python: 318147,
      JavaScript: 307441,
      CSS: 53616,
      HTML: 5130,
      "Inno Setup": 2389,
      PowerShell: 612,
    },
    links: [
      { label: "View Repository", url: "https://github.com/Mansoor9635/prism-pdf-studio" },
      { label: "Android v1.2.1 Release", url: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.1" },
      { label: "Windows v1.2.0 Release", url: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.0" },
    ],
  },
  {
    id: "tubeforge-studio",
    repoName: "tubeforge-studio",
    index: "W'02",
    slot: "1",
    title: "TubeForge Studio",
    tagline: "13 formats. Zero cloud uploads.",
    category: "FastAPI · yt-dlp · FFmpeg · Kotlin",
    filterTags: ["all", "kotlin", "python", "web", "releases"],
    year: "©2026",
    stars: 2,
    forks: 0,
    version: "v3.2.1",
    logo: "./assets/logos/tubeforge-logo.svg",
    image: "./assets/tubeforge.jpg",
    imageAlt: "Anodized obsidian and glowing emerald optical prism audio-video sculpture",
    url: "https://github.com/Mansoor9635/tubeforge-studio",
    releaseUrl: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.2.1",
    summary:
      "A local-first YouTube & Instagram downloader and media conversion workbench across 13 video, audio, and animated GIF formats—packaged for Windows desktop, Android APK, PWA, and Docker / Railway.",
    concept:
      "Media conversion should feel like a precision instrument instead of an ad-choked webpage. TubeForge unites yt-dlp and FFmpeg 7.1.1 behind a FastAPI backend, Edge WebView2 liquid-glass desktop shell, and native Jetpack Compose mobile app with built-in GitHub Releases auto-updating.",
    highlights: [
      {
        label: "Dual Media Engines",
        text: "yt-dlp (auto-updating) for public YouTube/Instagram extraction paired with bundled FFmpeg 7.1.1 transcoding, trimming, and muting.",
      },
      {
        label: "Windows Desktop Shell",
        text: "Standalone installer with persistent sidebar (Home, Downloader, Converter, Queue, History, Settings), keyboard shortcuts, and live storage meter.",
      },
      {
        label: "Android + PWA",
        text: "Native Kotlin + Jetpack Compose Material 3 app featuring 5-tab navigation, StatFs disk stats, WhatsApp Status Saver, and Dark/Light/System themes.",
      },
      {
        label: "Cloud-Ready Deploy",
        text: "Ships with Dockerfile and railway.toml so the web studio deploys cleanly on self-hosted machines or containers in minutes.",
      },
    ],
    languages: {
      Kotlin: 529058,
      Python: 218991,
      JavaScript: 47254,
      HTML: 36037,
      CSS: 34478,
      "Inno Setup": 2217,
      PowerShell: 1524,
      Dockerfile: 1033,
    },
    links: [
      { label: "View Repository", url: "https://github.com/Mansoor9635/tubeforge-studio" },
      { label: "Latest v3.2.1 Release", url: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.2.1" },
      { label: "v3.2.0 Liquid-Glass UI", url: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.2.0" },
    ],
  },
  {
    id: "haze-glass-engine",
    repoName: "prism-pdf-studio",
    index: "S'01",
    slot: "2",
    title: "Tiered Liquid Glass",
    tagline: "Zero-jank adaptive frosted chrome.",
    category: "Architecture Spotlight · prism-pdf-studio/android",
    filterTags: ["all", "kotlin"],
    year: "©2026",
    stars: 2,
    forks: 0,
    version: "Haze 2.3.0",
    logo: "./assets/logos/haze-glass-logo.svg",
    image: "./assets/liquid-glass.jpg",
    imageAlt: "Layered frosted liquid-glass rounded monolithic slabs over dark ferns and obsidian water",
    url: "https://github.com/Mansoor9635/prism-pdf-studio/tree/main/android",
    releaseUrl: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.1",
    summary:
      "Hardware-aware glassmorphism subsystem inside PrismPDF Android that dynamically steps between FULL_GLASS, FROSTED_BLUR, and SOLID_FAST tiers so mid-range and low-RAM devices stay silky smooth.",
    concept:
      "Glass looks stunning on flagship GPUs and awful when it triggers jank or ANRs on older hardware. This tiering system restricts glass strictly to floating chrome—never glass-on-glass, never over body text—and honors Battery Saver and Reduce Transparency automatically.",
    highlights: [
      {
        label: "FULL_GLASS Tier",
        text: "API 33+, ≥4608 MB RAM, Battery Saver off: backdrop blur, adaptive tint, specular highlight, and refraction on compact circular icon buttons.",
      },
      {
        label: "FROSTED_BLUR Tier",
        text: "API 31–32 or 3–4 GB mid-range devices: smooth backdrop blur without expensive refraction shader passes.",
      },
      {
        label: "SOLID_FAST Tier",
        text: "API 24–30, <3 GB RAM, low-RAM flags, or Reduce Transparency: zero GPU blur passes, crisp translucent solid surfaces.",
      },
      {
        label: "Accessibility First",
        text: "8dp spatial grid, 48dp minimum touch targets, TalkBack semantics, Reduce Motion compliance, and Predictive Back gestures.",
      },
    ],
    languages: {
      Kotlin: 428244,
    },
    links: [
      { label: "Browse Android Source", url: "https://github.com/Mansoor9635/prism-pdf-studio/tree/main/android" },
      { label: "PrismPDF Repository", url: "https://github.com/Mansoor9635/prism-pdf-studio" },
    ],
  },
  {
    id: "mansoor-profile",
    repoName: "Mansoor9635",
    index: "W'03",
    slot: "3",
    title: "Mansoor9635",
    tagline: "Design systems, code, and DevOps trajectory.",
    category: "GitHub Identity · README · Stack",
    filterTags: ["all", "web"],
    year: "©2025–26",
    stars: 0,
    forks: 0,
    version: "Profile",
    logo: "./assets/logos/mansoor-logo.svg",
    image: "./assets/devops-node.jpg",
    imageAlt: "Cluster of dark obsidian geometric cubes linked by glowing emerald glass conduits",
    url: "https://github.com/Mansoor9635/Mansoor9635",
    releaseUrl: "https://github.com/Mansoor9635",
    summary:
      "The core developer profile repository documenting Syed Mansoor Akhter's work in prompt engineering, UI/UX design, web and systems tooling (Figma, C, Express.js, Node.js, Python), and expansion into DevOps.",
    concept:
      "A great software craftsperson bridges AI-assisted prompt engineering and visual intuition with end-to-end delivery. This profile tracks the shift from pure UI/UX exploration into automated installers, Dockerized services, release verification, and native cross-platform shipping.",
    highlights: [
      {
        label: "Education & Base",
        text: "4th-year Computer Science & Engineering at Academy of Technology, Adisaptagram, Kolkata · Burdwan, West Bengal.",
      },
      {
        label: "Prompt & Design Craft",
        text: "Prompt Engineer & UI/UX Designer with 1+ year hands-on experience in Figma prototyping, AI workflows, spacing grids, and motion choreography.",
      },
      {
        label: "Core Stack",
        text: "Kotlin, Jetpack Compose, Python, FastAPI, PySide6, Node.js, Express.js, JavaScript, C, HTML/CSS, and Inno Setup.",
      },
      {
        label: "Next Horizon",
        text: "Deepening Docker, CI/CD release automation, Railway deployments, and end-to-end product delivery pipelines.",
      },
    ],
    languages: {},
    links: [
      { label: "Profile Repository", url: "https://github.com/Mansoor9635/Mansoor9635" },
      { label: "GitHub Profile", url: "https://github.com/Mansoor9635" },
    ],
  },
  {
    id: "mansoor-portfolio",
    repoName: "mansoor-portfolio",
    index: "W'04",
    slot: "4",
    title: "Mansoor Portfolio",
    tagline: "This site: emerald WebGL, zero build step.",
    category: "WebGL · Three.js · Vanilla ES Modules",
    filterTags: ["all", "web", "releases"],
    year: "©2026",
    stars: 0,
    forks: 0,
    version: "v1.0.0",
    logo: "./assets/logos/mansoor-logo.svg",
    image: "./assets/portfolio-web.svg",
    imageAlt: "Floating frameless obsidian glass slab glowing with sculpted emerald plasma waves and wireframe icosahedron",
    url: "https://github.com/Mansoor9635/mansoor-portfolio",
    releaseUrl: "https://github.com/Mansoor9635/mansoor-portfolio/releases/tag/v1.0.0",
    summary:
      "A high-contrast Botanical Sage & Obsidian Emerald interactive portfolio powered by a custom GLSL hero fluid-reveal shader, Three.js 3D Lab & sculptural collage, live GitHub REST API sync, and SPA history routing.",
    concept:
      "Built as a zero-bundler ES Module site so it deploys anywhere—GitHub Pages, InfinityFree, Vercel, or a local Python server—while sustaining silky 60–120fps motion by pausing offscreen WebGL contexts and capping DPR per device.",
    highlights: [
      {
        label: "Custom GLSL Hero",
        text: "Domain-warped emerald plasma revealed through the giant Syne wordmark under your pointer or touch—zero heavy MP4 downloads.",
      },
      {
        label: "Two Lazy 3D Scenes",
        text: "Interactive Three.js Lab (Morph, Crystal, Wire modes with drag inertia) plus a 5-object floating sculptural collage with 2D fallbacks.",
      },
      {
        label: "Live GitHub Sync",
        text: "Boots in 0ms from a verified snapshot, then refreshes repo counts, stars, language bytes, and releases with a 30-minute cache.",
      },
      {
        label: "SPA Routing & UX",
        text: "Full popstate/hashchange Back & Forward routing, case study curtain wipes, Copy Email modal, local Ask Mansoor guide, and Web Audio ambient pad.",
      },
    ],
    languages: {
      JavaScript: 97356,
      CSS: 68393,
      HTML: 32827,
    },
    links: [
      { label: "View Source on GitHub", url: "https://github.com/Mansoor9635/mansoor-portfolio" },
      { label: "Live Site (ifree.page)", url: "https://mansoor.ifree.page/" },
    ],
  },
];

export const RELEASES_SNAPSHOT = [
  {
    name: "Mansoor Portfolio v1.0.0 — Interactive 3D WebGL Site",
    tag: "v1.0.0",
    date: "26 Dec 2026",
    repo: "mansoor-portfolio",
    url: "https://github.com/Mansoor9635/mansoor-portfolio/releases/tag/v1.0.0",
  },
  {
    name: "TubeForge Studio v3.2.1 — Cache Refresh Fix",
    tag: "v3.2.1",
    date: "26 Dec 2026",
    repo: "tubeforge-studio",
    url: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.2.1",
  },
  {
    name: "TubeForge Studio v3.2.0 — Liquid-Glass Desktop UI",
    tag: "v3.2.0",
    date: "26 Dec 2026",
    repo: "tubeforge-studio",
    url: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.2.0",
  },
  {
    name: "TubeForge Studio v3.1.0 — Performance Update",
    tag: "v3.1.0",
    date: "26 Dec 2026",
    repo: "tubeforge-studio",
    url: "https://github.com/Mansoor9635/tubeforge-studio/releases/tag/v3.1.0",
  },
  {
    name: "PrismPDF Studio v1.2.1 — Android APK Suite",
    tag: "v1.2.1",
    date: "25 Dec 2026",
    repo: "prism-pdf-studio",
    url: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.1",
  },
  {
    name: "PrismPDF Studio v1.2.0 — Windows 11 Installer",
    tag: "v1.2.0",
    date: "25 Dec 2026",
    repo: "prism-pdf-studio",
    url: "https://github.com/Mansoor9635/prism-pdf-studio/releases/tag/v1.2.0",
  },
];

export const REEL_SLIDES = [
  {
    kicker: "01 / OFFLINE SUITE",
    word: "43 PDF TOOLS",
    sub: "PRISMPDF STUDIO · WINDOWS 11 & ANDROID API 24–37",
  },
  {
    kicker: "02 / ADAPTIVE CHROME",
    word: "LIQUID GLASS",
    sub: "HAZE 2.3.0 · FULL_GLASS · FROSTED_BLUR · SOLID_FAST",
  },
  {
    kicker: "03 / MEDIA ENGINE",
    word: "13 FORMATS",
    sub: "TUBEFORGE STUDIO · FASTAPI · YT-DLP · FFMPEG 7.1.1",
  },
  {
    kicker: "04 / WEBGL PORTFOLIO",
    word: "LIVE 3D SPACE",
    sub: "MANSOOR-PORTFOLIO · THREE.JS · GLSL · MANSOOR.IFREE.PAGE",
  },
  {
    kicker: "05 / CRAFT & SCALE",
    word: "PROMPT × DESIGN",
    sub: "SYED MANSOOR AKHTER · 4TH YEAR CSE · KOLKATA",
  },
];

export const FAQS = [
  {
    q: "What kind of software do you build?",
    a: "I focus on calm, high-craft local-first applications that feel effortless to use—spanning Windows 11 desktop utilities (PySide6, Edge WebView2), native Android apps (Kotlin + Jetpack Compose), self-hosted FastAPI/Docker web tools, and Figma-driven UI/UX systems.",
  },
  {
    q: "How do PrismPDF Studio and TubeForge Studio protect user privacy?",
    a: "Both apps run 100% locally on your machine or phone. PrismPDF processes PDFs and OCR completely offline via PyMuPDF, RapidOCR (ONNX), PdfBox-Android, and bundled ML Kit OCR. TubeForge executes yt-dlp and FFmpeg directly on-device with no cloud uploads or subscriptions.",
  },
  {
    q: "Does this portfolio stay synced with your GitHub automatically?",
    a: "Yes. It boots in 0ms from a verified static snapshot of Mansoor9635 so it never blocks or shows blank cards, then silently refreshes public repository counts, stars, language bytes, releases, and any newly created repos from the public GitHub REST API (cached for 30 minutes).",
  },
  {
    q: "What tools and languages are at the core of your stack?",
    a: "Kotlin, Jetpack Compose, Python (FastAPI, PySide6, PyMuPDF), JavaScript, Node.js, Express.js, HTML/CSS, C, Figma for interface design, Inno Setup & PowerShell for Windows packaging, and Docker/Railway for containerized deployments.",
  },
  {
    q: "Are you open to internships, collaborations, or prompt/UI/UX engineering work?",
    a: "Yes—I'm a 4th-year CSE student at Academy of Technology, Kolkata, and a Prompt Engineer actively open to AI workflow, product design, frontend/mobile engineering, and DevOps collaborations. Reach out via syedmansoorakhter15@gmail.com or LinkedIn.",
  },
  {
    q: "How was this portfolio built?",
    a: "It's a zero-build HTML, CSS, and vanilla ES Modules site using a custom WebGL GLSL hero shader, lazy Three.js 3D scenes, bespoke emerald visuals, SPA history routing, and live GitHub API sync—hosted open source at github.com/Mansoor9635/mansoor-portfolio.",
  },
  {
    q: "What are you exploring next?",
    a: "Deepening my DevOps skills—automated CI/CD release pipelines, container orchestration, reliable checksum-verified builds, and cross-platform performance engineering—so design quality carries all the way through delivery.",
  },
];
